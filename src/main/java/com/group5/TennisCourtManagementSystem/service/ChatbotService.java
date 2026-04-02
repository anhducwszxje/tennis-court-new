package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.ChatRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ChatResponse;

import java.util.List;

public interface ChatbotService {
    ChatResponse sendMessage(ChatRequest request);

    List<ChatResponse> getChatHistory(Long userId);

    void clearHistory(Long userId);
}
