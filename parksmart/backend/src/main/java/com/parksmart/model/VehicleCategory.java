package com.parksmart.model;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "vehicle_categories")
@Getter @Setter @NoArgsConstructor
public class VehicleCategory {
    @Id @Enumerated(EnumType.STRING) @Column(name = "vehicle_type", length = 16)
    private VehicleType vehicleType;
    @Column(nullable = false, length = 64)
    private String label;
    @Column(name = "slot_prefix", nullable = false, length = 4)
    private String slotPrefix;
    @Column(nullable = false)
    private boolean enabled = true;
    @Column(name = "total_capacity", nullable = false)
    private int totalCapacity;
}
