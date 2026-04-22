package com.group5.TennisCourtManagementSystem.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Table(name = "password_reset_tokens")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PasswordResetToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Column(nullable = false, unique = true, length = 255)
    String email;

    @Column(nullable = false, unique = true, length = 255)
    String token;

    @Column(nullable = false)
    boolean used;

    @Column(nullable = false, length = 255)
    String otpHash;

    @Column(nullable = false)
    LocalDateTime expiresAt;

    @Column(nullable = false)
    LocalDateTime createdAt;

    @Column(nullable = false)
    LocalDateTime lastSentAt;

    @Column
    LocalDateTime verifiedAt;

    @Column(nullable = false)
    int resendCount;

    @Column(nullable = false)
    int verifyAttempts;
}