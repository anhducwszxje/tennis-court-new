package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.Notification;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserUserIDOrderByCreatedAtDesc(Long userId);

    List<Notification> findByUserUserIDAndIsRead(Long userId, boolean isRead);

    long countByUserUserIDAndIsReadFalse(Long userId);

    boolean existsByUserUserIDAndTypeAndRelatedBookingId(Long userId, NotificationType type, Long relatedBookingId);

    java.util.Optional<Notification> findByIdAndUserUserID(Long id, Long userId);
}
