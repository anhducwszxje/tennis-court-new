package com.group5.TennisCourtManagementSystem.scheduler;

import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.NotificationRepository;
import com.group5.TennisCourtManagementSystem.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationScheduler {

    private final BookingRepository bookingRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;

    @Scheduled(cron = "0 0 * * * *")
    public void sendBookingReminders() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime lowerBound = now.plusHours(23);
        LocalDateTime upperBound = now.plusHours(25);

        List<Booking> upcomingBookings = bookingRepository.findUpcomingBookingsForReminder(lowerBound, upperBound);

        for (Booking booking : upcomingBookings) {
            boolean alreadyReminded = notificationRepository.existsByUserUserIDAndTypeAndRelatedBookingId(
                    booking.getUser().getUserID(),
                    NotificationType.BOOKING_REMINDER,
                    booking.getId()
            );

            if (alreadyReminded) {
                continue;
            }

            NotificationRequest request = NotificationRequest.builder()
                    .userId(booking.getUser().getUserID())
                    .type(NotificationType.BOOKING_REMINDER)
                    .title("Nhắc lịch đặt sân")
                    .content("Bạn có lịch đặt sân trong vòng 24 giờ tới. Vui lòng kiểm tra lại thời gian.")
                    .relatedBookingId(booking.getId())
                    .build();

            notificationService.sendNotification(request);
        }

        log.info("NotificationScheduler finished. Upcoming bookings checked: {}", upcomingBookings.size());
    }
}
