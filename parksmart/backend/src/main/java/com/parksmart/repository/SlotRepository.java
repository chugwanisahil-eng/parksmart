package com.parksmart.repository;

import com.parksmart.model.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface SlotRepository extends JpaRepository<ParkingSlot, Long> {
    List<ParkingSlot> findAllByOrderByIdAsc();

    /** Row lock prevents two concurrent entries from taking the same bay. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<ParkingSlot> findFirstByVehicleTypeAndStatusOrderByIdAsc(VehicleType type, SlotStatus status);

    long countByStatus(SlotStatus status);
    long countByVehicleType(VehicleType type);
    long countByVehicleTypeAndStatus(VehicleType type, SlotStatus status);
}
