package com.parksmart.repository;

import com.parksmart.model.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VehicleCategoryRepository extends JpaRepository<VehicleCategory, VehicleType> {}
