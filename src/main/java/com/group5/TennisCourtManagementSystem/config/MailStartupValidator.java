package com.group5.TennisCourtManagementSystem.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class MailStartupValidator implements ApplicationRunner {

    @Value("${mail.enabled:true}")
    private boolean mailEnabled;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${spring.mail.port:587}")
    private int mailPort;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.properties.mail.smtp.auth:true}")
    private boolean smtpAuth;

    @Value("${spring.mail.properties.mail.smtp.starttls.enable:true}")
    private boolean startTlsEnabled;

    @Value("${mail.from.email:}")
    private String fromEmail;

    @Value("${spring.rabbitmq.host:}")
    private String rabbitHost;

    @Value("${spring.rabbitmq.port:5672}")
    private int rabbitPort;

    @Value("${spring.rabbitmq.username:}")
    private String rabbitUsername;

    @Override
    public void run(ApplicationArguments args) {
        if (!mailEnabled) {
            log.warn("Mail sending is disabled (mail.enabled=false).");
            return;
        }

        if (rabbitHost == null || rabbitHost.isBlank()) {
            log.warn("RabbitMQ host is empty. Set RABBITMQ_HOST or spring.rabbitmq.host.");
        } else {
            log.info("RabbitMQ host is configured: {}:{}", rabbitHost, rabbitPort);
        }

        if (rabbitUsername == null || rabbitUsername.isBlank()) {
            log.warn("RabbitMQ username is empty. Set RABBITMQ_USERNAME or spring.rabbitmq.username.");
        }

        if (mailHost == null || mailHost.isBlank()) {
            log.warn("SMTP host is empty. Set MAIL_HOST or mail.smtp.host.");
            return;
        }

        log.info("Mail SMTP host is configured: {}", mailHost);
        if ("smtp.gmail.com".equalsIgnoreCase(mailHost) && mailPort != 587) {
            log.warn("Gmail SMTP is using non-standard port {}. Recommended port is 587 with STARTTLS.", mailPort);
        } else {
            log.info("Mail SMTP port is configured: {}", mailPort);
        }

        if (!smtpAuth) {
            log.warn("SMTP auth is disabled. Gmail SMTP requires authentication.");
        }

        if (!startTlsEnabled) {
            log.warn("STARTTLS is disabled. Gmail SMTP on port 587 requires STARTTLS.");
        }

        if (mailUsername == null || mailUsername.isBlank()) {
            log.warn("SMTP username is empty. Set MAIL_USERNAME or SMTP_USERNAME.");
        } else {
            log.info("Mail SMTP username is configured.");
        }

        if (fromEmail == null || fromEmail.isBlank()) {
            log.warn("MAIL_FROM_EMAIL is empty. It should match SMTP username for Gmail SMTP.");
            return;
        }

        if (fromEmail.contains("yourdomain.com")) {
            log.warn("MAIL_FROM_EMAIL appears to be a placeholder ({}). Use a verified sender domain.", fromEmail);
        }

        if (mailUsername != null
                && !mailUsername.isBlank()
                && "smtp.gmail.com".equalsIgnoreCase(mailHost)
                && !fromEmail.equalsIgnoreCase(mailUsername)) {
            log.warn("For Gmail SMTP, MAIL_FROM_EMAIL ({}) should match MAIL_USERNAME ({}).", fromEmail, mailUsername);
        }
    }
}
