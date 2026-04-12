package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.RegisterOtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RegisterOtpVerificationRepository extends JpaRepository<RegisterOtpVerification, Long> {
    Optional<RegisterOtpVerification> findByEmail(String email);

    void deleteByEmail(String email);
}