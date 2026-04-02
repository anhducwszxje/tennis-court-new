package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.NotificationResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Notification;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.NotificationRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.EmailService;
import com.group5.TennisCourtManagementSystem.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final EmailService emailService;

    @Override
    @Transactional
    public NotificationResponse sendNotification(NotificationRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + request.getUserId()));

        Notification notification = Notification.builder()
                .user(user)
                .type(request.getType())
                .title(request.getTitle())
                .content(request.getContent())
                .isRead(false)
                .relatedBookingId(request.getRelatedBookingId())
                .build();

        Notification saved = notificationRepository.save(notification);
        triggerEmailByType(saved);

        return toResponse(saved);
    }

    @Override
    public List<NotificationResponse> getUserNotifications(Long userId) {
        return notificationRepository.findByUserUserIDOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public NotificationResponse markAsRead(Long id, Long userId) {
        Notification notification = notificationRepository.findByIdAndUserUserID(id, userId)
                .orElseThrow(() -> new RuntimeException("Notification not found with ID: " + id));
        notification.setRead(true);
        return toResponse(notificationRepository.save(notification));
    }

    @Override
    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> notifications = notificationRepository.findByUserUserIDAndIsRead(userId, false);
        notifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    @Override
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserUserIDAndIsReadFalse(userId);
    }

    private void triggerEmailByType(Notification notification) {
        Long relatedBookingId = notification.getRelatedBookingId();
        if (relatedBookingId == null) {
            return;
        }

        Booking booking = bookingRepository.findById(relatedBookingId).orElse(null);
        if (booking == null) {
            return;
        }

        if (notification.getType() == NotificationType.BOOKING_CONFIRMED) {
            emailService.sendBookingConfirmation(booking);
        } else if (notification.getType() == NotificationType.BOOKING_CANCELLED) {
            emailService.sendBookingCancellation(booking, notification.getContent());
        } else if (notification.getType() == NotificationType.BOOKING_REMINDER) {
            emailService.sendBookingReminder(booking);
        } else if (notification.getType() == NotificationType.PAYMENT_SUCCESS) {
            emailService.sendPaymentReceipt(booking, "SYSTEM-NOTIFICATION");
        }
    }

    private NotificationResponse toResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .content(notification.getContent())
                .relatedBookingId(notification.getRelatedBookingId())
                .isRead(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
