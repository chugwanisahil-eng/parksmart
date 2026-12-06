package com.parksmart.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity @Table(name = "parking_slots")
@Getter @Setter @NoArgsConstructor
public class ParkingSlot {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "slot_number", nullable = false, unique = true, length = 16)
    private String slotNumber;
    @Column(nullable = false, length = 32)
    private String floor;
    @Column(nullable = false, length = 96)
    private String zone;
    @Enumerated(EnumType.STRING) @Column(name = "vehicle_type", nullable = false, length = 16)
    private VehicleType vehicleType;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private SlotStatus status = SlotStatus.AVAILABLE;
    @Column(name = "current_vehicle_number", length = 32)
    private String currentVehicleNumber;
    @Column(name = "occupied_since")
    private Instant occupiedSince;
    @Version
    private Long version;
}
