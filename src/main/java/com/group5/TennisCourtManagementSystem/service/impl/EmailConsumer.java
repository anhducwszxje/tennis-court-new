package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.EmailMessageDTO;
import com.group5.TennisCourtManagementSystem.config.RabbitMQConfig;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailConsumer {

    private static final Locale VI_LOCALE = Locale.forLanguageTag("vi-VN");

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;

    @Value("${mail.enabled:true}")
    private boolean mailEnabled;

    @Value("${mail.from.email:no-reply@yourdomain.com}")
    private String fromEmail;

    @RabbitListener(queues = RabbitMQConfig.EMAIL_QUEUE)
    public void consume(EmailMessageDTO emailMessage) {
        if (!mailEnabled) {
            log.warn("Mail delivery disabled. Dropping queued email to {}", emailMessage.getTo());
            return;
        }

        try {
            sendEmail(emailMessage);
            log.info("Consumed email message successfully: to={}, subject={}, template={}",
                    emailMessage.getTo(),
                    emailMessage.getSubject(),
                    emailMessage.getTemplateName());
        } catch (MailException exception) {
            log.error("Mail delivery failed. Message will be rejected to DLQ: to={}, subject={}",
                    emailMessage.getTo(),
                    emailMessage.getSubject(),
                    exception);
            throw new AmqpRejectAndDontRequeueException("Mail delivery failed and message moved to DLQ", exception);
        } catch (Exception exception) {
            log.error("Unexpected email consumer failure. Message will be rejected to DLQ: to={}, subject={}",
                    emailMessage.getTo(),
                    emailMessage.getSubject(),
                    exception);
            throw new AmqpRejectAndDontRequeueException("Unexpected email consumer failure", exception);
        }
    }

    private void sendEmail(EmailMessageDTO emailMessage) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail);
        helper.setTo(emailMessage.getTo());
        helper.setSubject(emailMessage.getSubject());
        helper.setText(resolveContent(emailMessage), hasTemplate(emailMessage));
        mailSender.send(message);
    }

    private String resolveContent(EmailMessageDTO emailMessage) {
        if (!hasTemplate(emailMessage)) {
            return emailMessage.getBody();
        }

        Context context = new Context(VI_LOCALE);
        for (Map.Entry<String, Object> entry : emailMessage.getTemplateData().entrySet()) {
            context.setVariable(entry.getKey(), entry.getValue());
        }
        return templateEngine.process(emailMessage.getTemplateName(), context);
    }

    private boolean hasTemplate(EmailMessageDTO emailMessage) {
        return emailMessage.getTemplateName() != null && !emailMessage.getTemplateName().isBlank();
    }
}
