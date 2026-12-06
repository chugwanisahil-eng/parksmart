package com.parksmart.model;

import jakarta.persistence.*;
import lombok.*;

/** Single-row table (id = 1). */
@Entity @Table(name = "admin_profile")
@Getter @Setter @NoArgsConstructor
public class AdminProfile {
    @Id private Long id = 1L;
    @Column(nullable = false, length = 96) private String name;
    @Column(length = 128) private String email;
    @Column(length = 96) private String role;
    @Column(length = 32) private String phone;
    @Column(length = 96) private String shift;
}
