package com.parksmart.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity @Table(name = "notifications")
@Getter @Setter @NoArgsConstructor
public class Notification {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 128) private String title;
    @Column(nullable = false, length = 255) private String message;
    @Column(nullable = false, length = 16) private String type = "INFO";
    @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();
    @Column(name = "is_read", nullable = false) private boolean read;
}
