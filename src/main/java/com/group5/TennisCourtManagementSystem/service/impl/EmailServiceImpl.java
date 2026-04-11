package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.service.EmailService;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import java.text.NumberFormat;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.Year;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.Locale;
import java.util.concurrent.ConcurrentLinkedQueue;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;
    private static final Locale VI_LOCALE = Locale.forLanguageTag("vi-VN");
    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm 'ngày' dd/MM/yyyy");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    @Value("${mail.enabled:true}")
    private boolean mailEnabled;

    @Value("${mail.from.email:no-reply@yourdomain.com}")
    private String fromEmail;

    @Value("${mail.retry.max-attempts:3}")
    private int maxRetryAttempts;

    @Value("${mail.retry.backoff-ms:1200}")
    private long retryBackoffMs;

    @Value("${mail.queue.max-size:200}")
    private int queueMaxSize;

    @Value("${mail.queue.max-attempts:8}")
    private int queueMaxAttempts;

    @Value("${mail.queue.batch-size:10}")
    private int queueBatchSize;

    private final ConcurrentLinkedQueue<QueuedEmail> failedQueue = new ConcurrentLinkedQueue<>();

    private enum SendOutcome {
        SUCCESS,
        RETRYABLE_FAILURE,
        NON_RETRYABLE_FAILURE
    }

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
            return;
        }
        SendOutcome outcome = sendWithRetry(to, subject, templateName, contextData);
        if (outcome == SendOutcome.RETRYABLE_FAILURE) {
            enqueueFailedEmail(to, subject, templateName, contextData, 0);
        }
    }

    private SendOutcome sendWithRetry(String to, String subject, String templateName, Map<String, Object> contextData) {
        for (int attempt = 1; attempt <= Math.max(1, maxRetryAttempts); attempt++) {
            try {
                sendOnce(to, subject, templateName, contextData);
                return SendOutcome.SUCCESS;
            } catch (Exception ex) {
                if (isNonRetryableEmailError(ex)) {
                    log.error("Non-retryable email failure for {} with template {}: {}", to, templateName, ex.getMessage(), ex);
                    return SendOutcome.NON_RETRYABLE_FAILURE;
                }
                log.warn("Email attempt {} failed to {} with template {}", attempt, to, templateName, ex);
                if (attempt < maxRetryAttempts && retryBackoffMs > 0) {
                    try {
                        Thread.sleep(retryBackoffMs);
                    } catch (InterruptedException interrupted) {
                        Thread.currentThread().interrupt();
                        return SendOutcome.RETRYABLE_FAILURE;
                    }
                }
            }
        }
        return SendOutcome.RETRYABLE_FAILURE;
    }

    private boolean isNonRetryableEmailError(Exception ex) {
        if (ex instanceof MailAuthenticationException) {
            return true;
        }

        String message = ex.getMessage();
        if (message == null) {
            return false;
        }

        String normalized = message.toLowerCase(Locale.ROOT);
        return normalized.contains("authentication failed")
                || normalized.contains("username and password not accepted")
                || normalized.contains("invalid recipient")
                || normalized.contains("invalid addresses")
                || normalized.contains("sender address rejected")
                || normalized.contains("mailbox unavailable")
                || normalized.contains("address not found");
    }

    private void sendOnce(String to, String subject, String templateName, Map<String, Object> contextData) throws Exception {
        Context context = new Context(VI_LOCALE);
        contextData.forEach(context::setVariable);
        String htmlContent = templateEngine.process(templateName, context);

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);
        mailSender.send(message);
        log.info("Email sent successfully to {} with template {}", to, templateName);
    }

    private void enqueueFailedEmail(String to, String subject, String templateName, Map<String, Object> contextData, int attempts) {
        if (failedQueue.size() >= queueMaxSize) {
            failedQueue.poll();
        }
        failedQueue.offer(new QueuedEmail(to, subject, templateName, new HashMap<>(contextData), attempts + 1));
        log.warn("Email moved to retry queue: to={}, template={}, queued={}", to, templateName, failedQueue.size());
    }

    @Scheduled(fixedDelayString = "${mail.queue.process-interval-ms:30000}")
    public void processFailedEmailQueue() {
        int processed = 0;
        while (processed < queueBatchSize) {
            QueuedEmail queued = failedQueue.poll();
            if (queued == null) {
                return;
            }

            if (queued.attempts >= queueMaxAttempts) {
                log.error("Dropping email after max queued attempts: to={}, template={}", queued.to, queued.templateName);
                processed++;
                continue;
            }

            if (sendWithRetry(queued.to, queued.subject, queued.templateName, queued.contextData)
                    == SendOutcome.RETRYABLE_FAILURE) {
                enqueueFailedEmail(queued.to, queued.subject, queued.templateName, queued.contextData, queued.attempts);
            }
            processed++;
        }
    }

    private static class QueuedEmail {
        private final String to;
        private final String subject;
        private final String templateName;
        private final Map<String, Object> contextData;
        private final int attempts;
        @SuppressWarnings("unused")
        private final LocalDateTime createdAt = LocalDateTime.now();

        private QueuedEmail(String to, String subject, String templateName, Map<String, Object> contextData, int attempts) {
            this.to = to;
            this.subject = subject;
            this.templateName = templateName;
            this.contextData = contextData;
            this.attempts = attempts;
        }
    }
}
