package com.group5.TennisCourtManagementSystem.service.scheduler;

import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class PaymentTimeoutScheduler {

    PaymentRepository paymentRepository;
    BookingRepository bookingRepository;

    // Auto-cancel booking if still waiting for payment after 30 minutes.
    @Scheduled(fixedDelay = 300000)
    @Transactional
    public void autoCancelExpiredPendingPayments() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(30);
        List<Payment> expiredPendingPayments = paymentRepository.findByStatusAndCreatedAtBefore(PaymentStatus.PENDING,
                cutoff);

        if (expiredPendingPayments.isEmpty()) {
            return;
        }

        Set<Long> handledBookingIds = new HashSet<>();
        int cancelledCount = 0;

        for (Payment payment : expiredPendingPayments) {
            Booking booking = payment.getBooking();
            if (booking == null || booking.getId() == null || handledBookingIds.contains(booking.getId())) {
                continue;
            }

            handledBookingIds.add(booking.getId());

            if (booking.getStatus() == BookingStatus.CANCELLED || booking.getStatus() == BookingStatus.COMPLETED) {
                continue;
            }

            // Only auto-cancel bookings that are still waiting for payment confirmation.
            if (booking.getStatus() != BookingStatus.PENDING) {
                continue;
            }

            List<Payment> bookingPayments = paymentRepository.findByBookingId(booking.getId());
            boolean hasSuccessPayment = bookingPayments.stream()
                    .anyMatch(p -> p.getStatus() == PaymentStatus.DEPOSITED || p.getStatus() == PaymentStatus.PAID);

            if (hasSuccessPayment) {
                continue;
            }

            booking.setStatus(BookingStatus.CANCELLED);
            bookingRepository.save(booking);

            bookingPayments.stream()
                    .filter(p -> p.getStatus() == PaymentStatus.PENDING)
                    .forEach(p -> p.setStatus(PaymentStatus.FAILED));
            paymentRepository.saveAll(bookingPayments);

            cancelledCount++;
            log.info("Auto-cancelled booking #{} due to payment timeout over 30 minutes", booking.getId());
        }

        if (cancelledCount > 0) {
            log.info("Payment timeout scheduler completed. Auto-cancelled {} booking(s).", cancelledCount);
        }
    }
}
