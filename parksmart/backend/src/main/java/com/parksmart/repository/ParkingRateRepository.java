package com.parksmart.repository;

import com.parksmart.model.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ParkingRateRepository extends JpaRepository<ParkingRate, VehicleType> {}
