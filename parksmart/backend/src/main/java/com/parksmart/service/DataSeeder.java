package com.parksmart.service;

import com.parksmart.model.*;
import com.parksmart.repository.*;
import com.parksmart.util.FeeCalculator;
import com.parksmart.util.FeeCalculator.Fee;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

/** Seeds the same 40-bay layout + demo data the mock frontend uses. Runs only on an empty database. */
@Component @RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final SlotRepository slotRepo;
    private final SessionRepository sessionRepo;
    private final ParkingRateRepository rateRepo;
    private final VehicleCategoryRepository categoryRepo;
    private final FacilitySettingsRepository facilityRepo;
    private final AdminProfileRepository profileRepo;
    private final NotificationRepository notificationRepo;

    @Value("${app.seed.enabled:true}") private boolean enabled;

    @Override @Transactional
    public void run(String... args) {
        if (!enabled || slotRepo.count() > 0) return;
        Random rnd = new Random(42);

        FacilitySettings f = new FacilitySettings();
        f.setFacilityName("ParkSmart Central Plaza"); f.setAddress("420 Innovation Drive, Downtown District");
        f.setCurrency("USD"); f.setTotalFloors(3); f.setOpeningHours("24/7 Automated Access");
        facilityRepo.save(f);

        AdminProfile p = new AdminProfile();
        p.setName("Alex Morgan"); p.setEmail("alex.morgan@parksmart.io"); p.setRole("Facility Administrator");
        p.setPhone("+1 (415) 890-4421"); p.setShift("Day Shift (07:00 – 19:00)");
        profileRepo.save(p);

        // type, label, prefix, capacity, floor, zone, hourly, min, grace
        Object[][] cfg = {
            {VehicleType.BIKE,  "Bike / Two-Wheeler", "B", 10, "Ground", "Zone A • Two-Wheeler Bay",     "2.00",  "2.00",  15},
            {VehicleType.CAR,   "Car / Sedan",        "C", 16, "Level 1", "Zone B • Standard Sedan Deck", "5.00",  "5.00",  15},
            {VehicleType.SUV,   "SUV / Crossover",    "S", 10, "Level 2", "Zone C • SUV Deck",            "7.00",  "7.00",  15},
            {VehicleType.TRUCK, "Truck / Heavy",      "T", 4,  "Ground", "Zone D • Heavy Vehicle Bay",    "12.00", "12.00", 15},
        };
        Map<VehicleType, List<ParkingSlot>> byType = new EnumMap<>(VehicleType.class);
        Map<VehicleType, ParkingRate> rateMap = new EnumMap<>(VehicleType.class);
        for (Object[] c : cfg) {
            VehicleType t = (VehicleType) c[0];
            VehicleCategory cat = new VehicleCategory();
            cat.setVehicleType(t); cat.setLabel((String) c[1]); cat.setSlotPrefix((String) c[2]);
            cat.setEnabled(true); cat.setTotalCapacity((Integer) c[3]);
            categoryRepo.save(cat);

            ParkingRate r = new ParkingRate();
            r.setVehicleType(t); r.setHourlyRate(new BigDecimal((String) c[6]));
            r.setMinimumFee(new BigDecimal((String) c[7])); r.setGracePeriodMinutes((Integer) c[8]);
            rateRepo.save(r);
            rateMap.put(t, r);

            List<ParkingSlot> list = new ArrayList<>();
            for (int i = 1; i <= (Integer) c[3]; i++) {
                ParkingSlot s = new ParkingSlot();
                s.setSlotNumber(String.format("%s-%02d", c[2], i));
                s.setFloor((String) c[4]); s.setZone((String) c[5]); s.setVehicleType(t);
                list.add(slotRepo.save(s));
            }
            byType.put(t, list);
        }

        Instant now = Instant.now();
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        VehicleType[] types = VehicleType.values();
        // ~30 days of completed history
        for (int d = 29; d >= 0; d--) {
            LocalDate day = today.minusDays(d);
            long dayStart = day.atStartOfDay(ZoneOffset.UTC).toEpochSecond();
            long spanSec = d == 0 ? Math.max(60, now.getEpochSecond() - dayStart) : 86_400;
            int count = 5 + rnd.nextInt(10);
            for (int k = 0; k < count; k++) {
                VehicleType t = types[weighted(rnd)];
                Instant exit = Instant.ofEpochSecond(dayStart + (long) (rnd.nextDouble() * spanSec));
                Instant entry = exit.minusSeconds((30 + rnd.nextInt(450)) * 60L);
                Fee fee = FeeCalculator.compute(entry, exit, rateMap.get(t));
                List<ParkingSlot> pool = byType.get(t);
                ParkingSession s = new ParkingSession();
                s.setSessionId("TMP-" + UUID.randomUUID().toString().substring(0, 20));
                s.setVehicleNumber(plate(rnd)); s.setVehicleType(t); s.setSlot(pool.get(rnd.nextInt(pool.size())));
                s.setEntryTime(entry); s.setExitTime(exit); s.setDurationMinutes(fee.minutes());
                s.setBillableHours(fee.billableHours()); s.setAmountPaid(fee.total()); s.setStatus(SessionStatus.COMPLETED);
                s = sessionRepo.save(s);
                s.setSessionId(String.format("PS-%d-%04d", entry.atZone(ZoneOffset.UTC).getYear(), s.getId()));
            }
        }
        // a few currently parked vehicles
        VehicleType[] active = {VehicleType.CAR, VehicleType.CAR, VehicleType.BIKE, VehicleType.SUV, VehicleType.TRUCK, VehicleType.CAR};
        for (VehicleType t : active) {
            ParkingSlot slot = byType.get(t).stream().filter(x -> x.getStatus() == SlotStatus.AVAILABLE).findFirst().orElse(null);
            if (slot == null) continue;
            Instant entry = now.minusSeconds((20 + rnd.nextInt(280)) * 60L);
            String pl = plate(rnd);
            slot.setStatus(SlotStatus.OCCUPIED); slot.setCurrentVehicleNumber(pl); slot.setOccupiedSince(entry);
            ParkingSession s = new ParkingSession();
            s.setSessionId("TMP-" + UUID.randomUUID().toString().substring(0, 20));
            s.setVehicleNumber(pl); s.setVehicleType(t); s.setSlot(slot); s.setEntryTime(entry); s.setStatus(SessionStatus.PARKED);
            s = sessionRepo.save(s);
            s.setSessionId(String.format("PS-%d-%04d", entry.atZone(ZoneOffset.UTC).getYear(), s.getId()));
        }

        notify("INFO", "System ready", "ParkSmart backend started with demo data.", now.minusSeconds(60));
        notify("SUCCESS", "Daily report generated", "Yesterday's earnings report is available.", now.minusSeconds(3600));
        notify("WARNING", "Heavy vehicle bay filling up", "Zone D occupancy is above 50%.", now.minusSeconds(7200));
    }

    private void notify(String type, String title, String msg, Instant at) {
        Notification n = new Notification();
        n.setType(type); n.setTitle(title); n.setMessage(msg); n.setCreatedAt(at);
        notificationRepo.save(n);
    }

    private static int weighted(Random r) { int x = r.nextInt(100); return x < 15 ? 0 : x < 70 ? 1 : x < 90 ? 2 : 3; }

    private static String plate(Random r) {
        String L = "ABCDEFGHJKLMNPRSTUVWXYZ";
        return "" + L.charAt(r.nextInt(L.length())) + L.charAt(r.nextInt(L.length())) + "-" + (100 + r.nextInt(900)) + "-"
                + L.charAt(r.nextInt(L.length())) + L.charAt(r.nextInt(L.length())) + L.charAt(r.nextInt(L.length()));
    }
}
