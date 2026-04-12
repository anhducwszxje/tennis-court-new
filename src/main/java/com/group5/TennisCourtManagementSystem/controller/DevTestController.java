package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.NotificationResponse;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Development-only test controller for manual notification + email testing.
 * Disabled in production via: dev.test-endpoints.enabled=false
 */
@RestController
@RequestMapping("/api/dev/test")
@RequiredArgsConstructor
@ConditionalOnProperty(name = "dev.test-endpoints.enabled", havingValue = "true", matchIfMissing = true)
@Slf4j
public class DevTestController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    @Value("${dev.test-user-id:1}")
    private Long testUserId;

    /**
     * Trigger a test notification with email send.
     * Example: POST /api/dev/test/notification/send
     */
    @PostMapping("/notification/send")
    public ResponseEntity<ApiResponse<NotificationResponse>> sendTestNotification() {
        log.info("=== DEV TEST: Sending notification + email to userId={} ===", testUserId);

        try {
            var user = userRepository.findById(testUserId)
                    .orElseThrow(() -> new RuntimeException("Test user not found: " + testUserId));

            log.info("Test user: {} ({})", user.getUsername(), user.getEmail());

            NotificationRequest request = NotificationRequest.builder()
                    .userId(testUserId)
                    .type(NotificationType.BOOKING_CONFIRMED)
                    .title("🧪 Kiểm tra hệ thống - Thông báo test")
                    .content("Đây là email test từ Notification Service. Nếu nhận được email này, hệ thống gửi mail hoạt động bình thường.")
                    .relatedBookingId(1L)
                    .build();

            NotificationResponse response = notificationService.sendNotification(request);

            log.info("✓ Notification created: id={}, type={}", response.getId(), response.getType());
            log.info("✓ Email should be sent to: {}", user.getEmail());
            log.info("  - If SMTP fails initially, check backend logs for 'Email moved to retry queue'");
            log.info("  - Retry queue processes every 30 seconds");

            return ResponseEntity.ok(ApiResponse.<NotificationResponse>builder()
                    .code(1000)
                    .message("Test notification sent. Check email at: " + user.getEmail())
                    .result(response)
                    .build());

        } catch (Exception ex) {
            log.error("✗ Test notification failed:", ex);
            return ResponseEntity.ok(ApiResponse.<NotificationResponse>builder()
                    .code(5000)
                    .message("Test failed: " + ex.getMessage())
                    .build());
        }
    }

    /**
     * Check current notification queue status.
     * Example: GET /api/dev/test/email-queue/status
     */
    @GetMapping("/email-queue/status")
    public ResponseEntity<ApiResponse<String>> getEmailQueueStatus() {
        String status = """
                Email Retry/Queue System Status:
                - Retry attempts per email: 3 (configurable via MAIL_RETRY_MAX_ATTEMPTS)
                - Queue max size: 200 emails
                - Queue max attempts: 8 (before drop)
                - Queue processing interval: 30 seconds
                - Backoff between retries: 1200ms (1.2s)
                
                To monitor queue activity:
                1. Watch backend logs for 'Email moved to retry queue'
                2. Watch for 'Email attempt X failed' warnings
                3. Success = no queue entry created
                
                Current configuration:
                - MAIL_RETRY_MAX_ATTEMPTS=${mail.retry.max-attempts}
                - MAIL_QUEUE_MAX_ATTEMPTS=${mail.queue.max-attempts}
                - MAIL_QUEUE_PROCESS_INTERVAL_MS=${mail.queue.process-interval-ms}
                """;

        return ResponseEntity.ok(ApiResponse.<String>builder()
                .code(1000)
                .message("Email queue info")
                .result(status)
                .build());
    }
}


