package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.EmailMessageDTO;

public interface EmailProducer {
    void publish(EmailMessageDTO emailMessage);
}
