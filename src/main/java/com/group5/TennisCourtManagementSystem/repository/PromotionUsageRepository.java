package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.PromotionUsage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface PromotionUsageRepository extends JpaRepository<PromotionUsage, Long> {
    boolean existsByPromotionIdAndUserUserID(Long promotionId, Long userId);
    boolean existsByPromotionIdAndUserUserIDAndUsedDate(Long promotionId, Long userId, LocalDate usedDate);
    long countByPromotionId(Long promotionId);
    long countByPromotionIdAndUserUserID(Long promotionId, Long userId);
    long countByPromotionIdAndUserUserIDAndUsedDate(Long promotionId, Long userId, LocalDate usedDate);
    boolean existsByBookingId(Long bookingId);
}
