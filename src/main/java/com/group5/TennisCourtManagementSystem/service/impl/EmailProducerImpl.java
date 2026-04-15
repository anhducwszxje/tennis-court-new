package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.EmailMessageDTO;
import com.group5.TennisCourtManagementSystem.config.RabbitMQConfig;
import com.group5.TennisCourtManagementSystem.service.EmailProducer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailProducerImpl implements EmailProducer {

    private final RabbitTemplate rabbitTemplate;

    @Override
    public void publish(EmailMessageDTO emailMessage) {
        try {
            rabbitTemplate.convertAndSend(
                    RabbitMQConfig.EMAIL_EXCHANGE,
                    RabbitMQConfig.EMAIL_ROUTING_KEY,
                    emailMessage
            );
            log.info("Published email message to broker: to={}, subject={}, template={}",
                    emailMessage.getTo(),
                    emailMessage.getSubject(),
                    emailMessage.getTemplateName());
        } catch (AmqpException exception) {
            log.error("Failed to publish email message to broker: to={}, subject={}",
                    emailMessage.getTo(),
                    emailMessage.getSubject(),
                    exception);
            throw exception;
        }
    }
}
