package com.parksmart.service;

import com.parksmart.dto.Dtos.*;
import com.parksmart.model.*;
import com.parksmart.repository.*;
import com.parksmart.util.FeeCalculator;
import com.parksmart.util.FeeCalculator.Fee;
import com.parksmart.util.PlateUtil;
import com.parksmart.web.ApiException;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;

@Service @RequiredArgsConstructor
public class ParkingService {
    private final SlotRepository slots;
    private final SessionRepository sessions;
    private final ParkingRateRepository rates;
    private final VehicleCategoryRepository categories;
    private final FacilitySettingsRepository facility;
    private final NotificationService notifications;

    @Transactional(readOnly = true)
    public List<SlotDto> listSlots() {
        return slots.findAllByOrderByIdAsc().stream().map(Mapper::slot).toList();
    }

    @Transactional
    public VehicleEntryResponse enter(VehicleEntryRequest req) {
        String plate = requirePlate(req.vehicleNumber());
        VehicleType type = req.vehicleType();

        categories.findById(type).ifPresent(c -> {
            if (!c.isEnabled())
                throw new ApiException(HttpStatus.CONFLICT, "CATEGORY_DISABLED", "Vehicle type " + type + " is currently disabled.");
        });
        if (sessions.findFirstByVehicleNumberAndStatus(plate, SessionStatus.PARKED).isPresent())
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_PARKED", "Vehicle " + plate + " already has an active parking session.");

        ParkingSlot slot = slots.findFirstByVehicleTypeAndStatusOrderByIdAsc(type, SlotStatus.AVAILABLE)
                .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "NO_SLOTS_AVAILABLE",
                        "No available parking slots remaining for vehicle type " + type + "."));

        Instant now = Instant.now();
        slot.setStatus(SlotStatus.OCCUPIED);
        slot.setCurrentVehicleNumber(plate);
        slot.setOccupiedSince(now);

        ParkingSession s = new ParkingSession();
        s.setSessionId("TMP-" + UUID.randomUUID().toString().substring(0, 20));
        s.setVehicleNumber(plate);
        s.setVehicleType(type);
        s.setSlot(slot);
        s.setEntryTime(now);
        s.setStatus(SessionStatus.PARKED);
        s = sessions.save(s);
        s.setSessionId(String.format("PS-%d-%04d", now.atZone(ZoneOffset.UTC).getYear(), s.getId()));

        notifications.push("SUCCESS", "Vehicle entered", plate + " parked in slot " + slot.getSlotNumber());
        return new VehicleEntryResponse(s.getSessionId(), plate, type, slot.getSlotNumber(), now, SessionStatus.PARKED);
    }

    @Transactional(readOnly = true)
    public FeeCalculationResponse calculate(CalculateFeeRequest req) {
        String plate = PlateUtil.normalize(req.vehicleNumber());
        ParkingSession s = sessions.findFirstByVehicleNumberAndStatus(plate, SessionStatus.PARKED)
                .orElseThrow(() -> notFound(plate));
        Instant now = Instant.now();
        Fee fee = FeeCalculator.compute(s.getEntryTime(), now, rateFor(s.getVehicleType()));
        return new FeeCalculationResponse(s.getSessionId(), plate, s.getVehicleType(), s.getSlot().getSlotNumber(),
                s.getEntryTime(), now, fee.minutes(), fee.billableHours(), fee.hourlyRate(), fee.total(), currency());
    }

    @Transactional
    public ConfirmExitResponse confirm(ConfirmExitRequest req) {
        String plate = PlateUtil.normalize(req.vehicleNumber());
        ParkingSession s = sessions.findForUpdate(req.sessionId().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Session " + req.sessionId() + " not found."));
        if (!s.getVehicleNumber().equals(plate))
            throw new ApiException(HttpStatus.CONFLICT, "SESSION_MISMATCH", "Session does not belong to vehicle " + plate + ".");
        if (s.getStatus() != SessionStatus.PARKED)
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_COMPLETED", "Session " + s.getSessionId() + " is already completed.");

        Instant now = Instant.now();
        Fee fee = FeeCalculator.compute(s.getEntryTime(), now, rateFor(s.getVehicleType())); // authoritative, server-side
        s.setExitTime(now);
        s.setDurationMinutes(fee.minutes());
        s.setBillableHours(fee.billableHours());
        s.setAmountPaid(fee.total());
        s.setStatus(SessionStatus.COMPLETED);

        ParkingSlot slot = s.getSlot();
        slot.setStatus(SlotStatus.AVAILABLE);
        slot.setCurrentVehicleNumber(null);
        slot.setOccupiedSince(null);

        notifications.push("INFO", "Vehicle exited", plate + " checked out from " + slot.getSlotNumber() + " — paid " + fee.total() + " " + currency());
        return new ConfirmExitResponse(s.getSessionId(), plate, s.getVehicleType(), slot.getSlotNumber(), s.getEntryTime(),
                now, fee.minutes(), fee.billableHours(), fee.total(), SessionStatus.COMPLETED);
    }

    @Transactional(readOnly = true)
    public List<ParkedVehicle> active() {
        return sessions.findByStatusOrderByEntryTimeDesc(SessionStatus.PARKED).stream().map(Mapper::parked).toList();
    }

    @Transactional(readOnly = true)
    public PaginatedResponse<ParkingHistorySession> history(String search, LocalDate start, LocalDate end,
                                                            String sortOrder, int page, int pageSize) {
        int p = Math.max(1, page);
        int size = Math.min(100, Math.max(1, pageSize));
        Sort sort = Sort.by("asc".equalsIgnoreCase(sortOrder) ? Sort.Direction.ASC : Sort.Direction.DESC, "exitTime");

        Specification<ParkingSession> spec = (root, q, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            preds.add(cb.equal(root.get("status"), SessionStatus.COMPLETED));
            if (search != null && !search.isBlank()) {
                String like = "%" + search.trim().replaceAll("\\s+", "-").toLowerCase() + "%";
                preds.add(cb.or(cb.like(cb.lower(root.get("vehicleNumber")), like),
                        cb.like(cb.lower(root.get("sessionId")), like)));
            }
            if (start != null)
                preds.add(cb.greaterThanOrEqualTo(root.get("exitTime"), start.atStartOfDay(ZoneOffset.UTC).toInstant()));
            if (end != null)
                preds.add(cb.lessThan(root.get("exitTime"), end.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant()));
            return cb.and(preds.toArray(new Predicate[0]));
        };

        Page<ParkingSession> result = sessions.findAll(spec, PageRequest.of(p - 1, size, sort));
        return new PaginatedResponse<>(result.getContent().stream().map(Mapper::history).toList(),
                result.getTotalElements(), p, size, result.getTotalPages());
    }

    // ----- helpers -----
    private String requirePlate(String raw) {
        String plate = PlateUtil.normalize(raw);
        if (!PlateUtil.isValid(plate))
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PLATE", "Registration plate must be 3–20 characters (letters, digits, hyphen).");
        return plate;
    }

    private ParkingRate rateFor(VehicleType t) {
        return rates.findById(t).orElseThrow(() ->
                new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "RATE_NOT_CONFIGURED", "No tariff configured for " + t + "."));
    }

    private String currency() {
        return facility.findById(1L).map(FacilitySettings::getCurrency).orElse("USD");
    }

    private ApiException notFound(String plate) {
        return new ApiException(HttpStatus.NOT_FOUND, "VEHICLE_NOT_FOUND", "No active parking session found for vehicle " + plate + ".");
    }
}
