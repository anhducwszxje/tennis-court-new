package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    Optional<PasswordResetToken> findByEmail(String email);

    void deleteByEmail(String email);
}