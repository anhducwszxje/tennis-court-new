package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.EmailMessageDTO;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.service.EmailProducer;
import com.group5.TennisCourtManagementSystem.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.Year;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {

    private final EmailProducer emailProducer;
    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm 'ngày' dd/MM/yyyy");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    private static final Locale VI_LOCALE = Locale.forLanguageTag("vi-VN");

    @Value("${mail.enabled:true}")
    private boolean mailEnabled;

    @Override
    public void sendBookingConfirmation(Booking booking) {
        Map<String, Object> context = baseBookingContext(booking);
        context.put("bookingStatus", "Đã xác nhận");
        sendTemplateEmail(
                booking.getUser().getEmail(),
                "Xác nhận đặt sân thành công",
                "email/booking-confirmation",
                context
        );
    }

    @Override
    public void sendBookingCancellation(Booking booking, String reason) {
        Map<String, Object> context = baseBookingContext(booking);
        context.put("bookingStatus", "Đã hủy");
        context.put("reason", reason == null || reason.isBlank() ? "Theo yêu cầu của khách hàng" : reason);

        sendTemplateEmail(
                booking.getUser().getEmail(),
                "Thông báo hủy đặt sân",
                "email/booking-cancelled",
                context
        );
    }

    @Override
    public void sendBookingReminder(Booking booking) {
        Map<String, Object> context = baseBookingContext(booking);
        sendTemplateEmail(
                booking.getUser().getEmail(),
                "Nhắc lịch đặt sân sắp tới",
                "email/booking-reminder",
                context
        );
    }

    @Override
    public void sendPaymentReceipt(Booking booking, String transactionId) {
        Map<String, Object> context = baseBookingContext(booking);
        context.put("transactionId", transactionId == null ? "N/A" : transactionId);

        sendTemplateEmail(
                booking.getUser().getEmail(),
                "Biên lai thanh toán đặt sân",
                "email/payment-receipt",
                context
        );
    }

    @Override
    public void sendGeneralNotification(User user, Booking booking, String subject, String content) {
        if (user == null || user.getEmail() == null || user.getEmail().isBlank()) {
            return;
        }

        Map<String, Object> context = new HashMap<>();
        context.put("fullName", resolveDisplayName(user));
        context.put("title", subject);
        context.put("content", content);
        context.put("hasBooking", booking != null);
        context.put("year", Year.now().getValue());

        if (booking != null) {
            context.putAll(baseBookingContext(booking));
        }

        sendTemplateEmail(
                user.getEmail(),
                subject,
                "email/notification-generic",
                context
        );
    }

    private Map<String, Object> baseBookingContext(Booking booking) {
        Map<String, Object> context = new HashMap<>();
        context.put("fullName", resolveDisplayName(booking.getUser()));
        context.put("courtName", booking.getCourt().getName());
        context.put("address", booking.getCourt().getAddress());
        context.put("startTime", booking.getStartTime());
        context.put("endTime", booking.getEndTime());
        context.put("totalPrice", booking.getTotalPrice());
        context.put("bookingId", booking.getId());
        context.put("formattedBookingDate", formatDate(booking.getStartTime()));
        context.put("formattedStartTime", formatDateTime(booking.getStartTime()));
        context.put("formattedEndTime", formatDateTime(booking.getEndTime()));
        context.put("formattedTimeRange", formatTimeRange(booking.getStartTime(), booking.getEndTime()));
        context.put("bookingDuration", formatDuration(booking.getStartTime(), booking.getEndTime()));
        context.put("formattedTotalPrice", formatCurrency(booking.getTotalPrice()));
        context.put("bookingStatus", resolveBookingStatus(booking));
        context.put("year", Year.now().getValue());
        return context;
    }

    private String formatDate(LocalDateTime dateTime) {
        return dateTime == null ? "N/A" : dateTime.format(DATE_FORMATTER);
    }

    private String formatDateTime(LocalDateTime dateTime) {
        return dateTime == null ? "N/A" : dateTime.format(DATE_TIME_FORMATTER);
    }

    private String formatTimeRange(LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime == null || endTime == null) {
            return "N/A";
        }
        return startTime.format(TIME_FORMATTER) + " - " + endTime.format(TIME_FORMATTER);
    }

    private String formatDuration(LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime == null || endTime == null) {
            return "N/A";
        }

        Duration duration = Duration.between(startTime, endTime);
        if (duration.isNegative() || duration.isZero()) {
            return "N/A";
        }

        long hours = duration.toHours();
        long minutes = duration.minusHours(hours).toMinutes();
        if (hours > 0 && minutes > 0) {
            return hours + " giờ " + minutes + " phút";
        }
        if (hours > 0) {
            return hours + " giờ";
        }
        return minutes + " phút";
    }

    private String formatCurrency(Double amount) {
        if (amount == null) {
            return "N/A";
        }
        NumberFormat currencyFormatter = NumberFormat.getCurrencyInstance(VI_LOCALE);
        return currencyFormatter.format(amount);
    }

    private String resolveBookingStatus(Booking booking) {
        if (booking.getStatus() == null) {
            return "Chờ xác nhận";
        }

        return switch (booking.getStatus()) {
            case PENDING -> "Chờ xác nhận";
            case CONFIRMED -> "Đã xác nhận";
            case COMPLETED -> "Đã hoàn thành";
            case CANCELLED -> "Đã hủy";
        };
    }

    private String resolveDisplayName(User user) {
        if (user == null) {
            return "Khách hàng";
        }

        String firstName = user.getFirstName() == null ? "" : user.getFirstName().trim();
        String lastName = user.getLastName() == null ? "" : user.getLastName().trim();
        String fullName = (firstName + " " + lastName).trim();

        if (!fullName.isBlank()) {
            return fullName;
        }
        if (user.getUsername() != null && !user.getUsername().isBlank()) {
            return user.getUsername();
        }
        return "Khách hàng";
    }

    private void sendTemplateEmail(String to, String subject, String templateName, Map<String, Object> contextData) {
        if (!mailEnabled) {
            log.warn("Mail publishing disabled. Skipping message to {}", to);
            return;
        }

        EmailMessageDTO emailMessage = EmailMessageDTO.builder()
                .to(to)
                .subject(subject)
                .body(subject)
                .templateName(templateName)
                .templateData(new HashMap<>(contextData))
                .build();

        emailProducer.publish(emailMessage);
    }
}
