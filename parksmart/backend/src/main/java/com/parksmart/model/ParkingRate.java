package com.parksmart.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Table(name = "parking_rates")
@Getter @Setter @NoArgsConstructor
public class ParkingRate {
    @Id @Enumerated(EnumType.STRING) @Column(name = "vehicle_type", length = 16)
    private VehicleType vehicleType;
    @Column(name = "hourly_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal hourlyRate;
    @Column(name = "minimum_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal minimumFee;
    @Column(name = "grace_period_minutes", nullable = false)
    private int gracePeriodMinutes;
}
