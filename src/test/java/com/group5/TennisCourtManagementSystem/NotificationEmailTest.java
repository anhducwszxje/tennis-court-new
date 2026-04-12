package com.group5.TennisCourtManagementSystem;

import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.NotificationService;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertNotNull;

@Slf4j
@SpringBootTest
public class NotificationEmailTest {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserRepository userRepository;

    /**
     * Test notification creation and email sending.
     * This test will:
     * 1. Find an existing user (or create a dummy test user)
     * 2. Create a test notification with type BOOKING_CONFIRMED
     * 3. Verify email is triggered (or queued for retry)
     * 4. Log results for manual verification
     */
    @Test
    public void testNotificationWithEmailSend() {
        log.info("=== START: Notification + Email Smoke Test ===");

        try {
            // Find a test user or use ID 1 (assumed to exist)
            Long testUserId = 1L;
            User testUser = userRepository.findById(testUserId).orElse(null);

            if (testUser == null) {
                log.warn("Test user with ID {} not found. Skipping email test.", testUserId);
                return;
            }

            log.info("Test User: {} ({})", testUser.getUsername(), testUser.getEmail());

            // Create a notification request
            NotificationRequest request = NotificationRequest.builder()
                    .userId(testUserId)
                    .type(NotificationType.BOOKING_CONFIRMED)
                    .title("Đơn đặt sân #TEST được xác nhận")
                    .content("Thông báo kiểm tra hệ thống email từ Notification Service.")
                    .relatedBookingId(1L) // Assuming booking ID 1 exists
                    .build();

            // Send notification (which triggers email)
            var response = notificationService.sendNotification(request);
            assertNotNull(response, "Notification response should not be null");

            log.info("✓ Notification created successfully: {}", response.getId());
            log.info("✓ Email should be sent to: {}", testUser.getEmail());
            log.info("  - If first attempt fails, email will be queued for retry");
            log.info("  - Next scheduled queue drain: every 30 seconds by default");

        } catch (Exception ex) {
            log.error("✗ Test failed with exception:", ex);
            throw new RuntimeException("Notification email test failed", ex);
        }

        log.info("=== END: Notification + Email Smoke Test ===");
    }
}

