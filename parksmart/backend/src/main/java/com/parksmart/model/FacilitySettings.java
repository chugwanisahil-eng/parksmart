package com.parksmart.model;

import jakarta.persistence.*;
import lombok.*;

/** Single-row table (id = 1). */
@Entity @Table(name = "facility_settings")
@Getter @Setter @NoArgsConstructor
public class FacilitySettings {
    @Id private Long id = 1L;
    @Column(name = "facility_name", nullable = false, length = 128) private String facilityName;
    @Column(length = 255) private String address;
    @Column(nullable = false, length = 8) private String currency = "USD";
    @Column(name = "total_floors") private int totalFloors;
    @Column(name = "opening_hours", length = 128) private String openingHours;
}
