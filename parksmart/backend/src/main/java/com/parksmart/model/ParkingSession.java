package com.parksmart.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "parking_sessions", indexes = {
        @Index(name = "idx_sess_plate_status", columnList = "vehicle_number,status"),
        @Index(name = "idx_sess_exit", columnList = "exit_time")})
@Getter @Setter @NoArgsConstructor
public class ParkingSession {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "session_id", nullable = false, unique = true, length = 40)
    private String sessionId;
    @Column(name = "vehicle_number", nullable = false, length = 32)
    private String vehicleNumber;
    @Enumerated(EnumType.STRING) @Column(name = "vehicle_type", nullable = false, length = 16)
    private VehicleType vehicleType;
    @ManyToOne(optional = false) @JoinColumn(name = "slot_id")
    private ParkingSlot slot;
    @Column(name = "entry_time", nullable = false)
    private Instant entryTime;
    @Column(name = "exit_time")
    private Instant exitTime;
    @Column(name = "duration_minutes")
    private Integer durationMinutes;
    @Column(name = "billable_hours")
    private Integer billableHours;
    @Column(name = "amount_paid", precision = 10, scale = 2)
    private BigDecimal amountPaid;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private SessionStatus status = SessionStatus.PARKED;
}
