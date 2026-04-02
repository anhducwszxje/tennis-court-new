package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import jakarta.mail.internet.MimeMessage;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentLinkedQueue;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;

    @Value("${spring.mail.username}")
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

    @Override
    public void sendBookingConfirmation(Booking booking) {
        Map<String, Object> context = baseBookingContext(booking);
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

    private Map<String, Object> baseBookingContext(Booking booking) {
        Map<String, Object> context = new HashMap<>();
        context.put("fullName", booking.getUser().getFirstName() + " " + booking.getUser().getLastName());
        context.put("courtName", booking.getCourt().getName());
        context.put("address", booking.getCourt().getAddress());
        context.put("startTime", booking.getStartTime());
        context.put("endTime", booking.getEndTime());
        context.put("totalPrice", booking.getTotalPrice());
        context.put("bookingId", booking.getId());
        return context;
    }

    private void sendTemplateEmail(String to, String subject, String templateName, Map<String, Object> contextData) {
        if (!sendWithRetry(to, subject, templateName, contextData)) {
            enqueueFailedEmail(to, subject, templateName, contextData, 0);
        }
    }

    private boolean sendWithRetry(String to, String subject, String templateName, Map<String, Object> contextData) {
        for (int attempt = 1; attempt <= Math.max(1, maxRetryAttempts); attempt++) {
            try {
                sendOnce(to, subject, templateName, contextData);
                return true;
            } catch (Exception ex) {
                log.warn("Email attempt {} failed to {} with template {}", attempt, to, templateName, ex);
                if (attempt < maxRetryAttempts && retryBackoffMs > 0) {
                    try {
                        Thread.sleep(retryBackoffMs);
                    } catch (InterruptedException interrupted) {
                        Thread.currentThread().interrupt();
                        return false;
                    }
                }
            }
        }
        return false;
    }

    private void sendOnce(String to, String subject, String templateName, Map<String, Object> contextData) throws Exception {
        Context context = new Context();
        contextData.forEach(context::setVariable);
        String htmlContent = templateEngine.process(templateName, context);

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);

        mailSender.send(message);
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

            if (!sendWithRetry(queued.to, queued.subject, queued.templateName, queued.contextData)) {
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
