package com.parksmart.service;

import com.parksmart.dto.Dtos.*;
import com.parksmart.model.*;
import com.parksmart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Comparator;

@Service @RequiredArgsConstructor
public class SettingsService {
    private final FacilitySettingsRepository facilityRepo;
    private final VehicleCategoryRepository categoryRepo;
    private final ParkingRateRepository rateRepo;
    private final AdminProfileRepository profileRepo;

    @Transactional(readOnly = true)
    public SettingsConfigResponse get() {
        FacilitySettings f = facilityRepo.findById(1L).orElseGet(FacilitySettings::new);
        AdminProfile p = profileRepo.findById(1L).orElseGet(AdminProfile::new);
        return new SettingsConfigResponse(
                new FacilityDto(f.getFacilityName(), f.getAddress(), f.getCurrency(), f.getTotalFloors(), f.getOpeningHours()),
                categoryRepo.findAll().stream().sorted(Comparator.comparing(VehicleCategory::getVehicleType))
                        .map(c -> new CategoryDto(c.getVehicleType(), c.getLabel(), c.getSlotPrefix(), c.isEnabled(), c.getTotalCapacity())).toList(),
                rateRepo.findAll().stream().sorted(Comparator.comparing(ParkingRate::getVehicleType))
                        .map(r -> new RateDto(r.getVehicleType(), r.getHourlyRate(), r.getMinimumFee(), r.getGracePeriodMinutes())).toList(),
                new ProfileDto(p.getName(), p.getEmail(), p.getRole(), p.getPhone(), p.getShift()));
    }

    @Transactional
    public SettingsConfigResponse update(SettingsConfigResponse in) {
        FacilitySettings f = facilityRepo.findById(1L).orElseGet(FacilitySettings::new);
        f.setFacilityName(in.facility().facilityName());
        f.setAddress(in.facility().address());
        f.setCurrency(in.facility().currency());
        f.setTotalFloors(in.facility().totalFloors());
        f.setOpeningHours(in.facility().openingHours());
        facilityRepo.save(f);

        for (CategoryDto d : in.categories()) {
            VehicleCategory c = categoryRepo.findById(d.vehicleType()).orElseGet(VehicleCategory::new);
            c.setVehicleType(d.vehicleType()); c.setLabel(d.label()); c.setSlotPrefix(d.slotPrefix());
            c.setEnabled(d.enabled()); c.setTotalCapacity(d.totalCapacity());
            categoryRepo.save(c);
        }
        for (RateDto d : in.rates()) {
            ParkingRate r = rateRepo.findById(d.vehicleType()).orElseGet(ParkingRate::new);
            r.setVehicleType(d.vehicleType()); r.setHourlyRate(d.hourlyRate());
            r.setMinimumFee(d.minimumFee()); r.setGracePeriodMinutes(d.gracePeriodMinutes());
            rateRepo.save(r);
        }
        AdminProfile p = profileRepo.findById(1L).orElseGet(AdminProfile::new);
        p.setName(in.profile().name()); p.setEmail(in.profile().email()); p.setRole(in.profile().role());
        p.setPhone(in.profile().phone()); p.setShift(in.profile().shift());
        profileRepo.save(p);
        return get();
    }
}
