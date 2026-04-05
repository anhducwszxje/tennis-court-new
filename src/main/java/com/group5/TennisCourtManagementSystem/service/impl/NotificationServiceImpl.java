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
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final EmailService emailService;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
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
        try {
            triggerEmailByType(saved);
        } catch (Exception ex) {
            // Preserve in-app notification even when SMTP is down or credentials are invalid.
            log.warn("Email send failed for notificationId={}, type={}", saved.getId(), saved.getType(), ex);
        }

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
        Booking booking = relatedBookingId == null
                ? null
                : bookingRepository.findById(relatedBookingId).orElse(null);

        switch (notification.getType()) {
            case BOOKING_CONFIRMED -> {
                if (booking != null) {
                    emailService.sendBookingConfirmation(booking);
                    return;
                }
            }
            case BOOKING_CANCELLED -> {
                if (booking != null) {
                    emailService.sendBookingCancellation(booking, notification.getContent());
                    return;
                }
            }
            case BOOKING_REMINDER -> {
                if (booking != null) {
                    emailService.sendBookingReminder(booking);
                    return;
                }
            }
            case PAYMENT_SUCCESS -> {
                if (booking != null) {
                    emailService.sendPaymentReceipt(booking, "SYSTEM-NOTIFICATION");
                    return;
                }
            }
            default -> {
                // For all other types we use a generic mail template.
            }
        }

        emailService.sendGeneralNotification(
                notification.getUser(),
                booking,
                notification.getTitle(),
                notification.getContent()
        );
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
