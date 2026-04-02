package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.ChatRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ChatResponse;
import com.group5.TennisCourtManagementSystem.ai.ChatIntent;
import com.group5.TennisCourtManagementSystem.ai.ChatbotEngine;
import com.group5.TennisCourtManagementSystem.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class ChatbotServiceImpl implements ChatbotService {

    private final ChatbotEngine chatbotEngine;

    @Value("${chatbot.history-ttl-minutes:1440}")
    private long historyTtlMinutes;

    @Value("${chatbot.session-ttl-minutes:240}")
    private long sessionTtlMinutes;

    private final Map<Long, ExpiringList<ChatResponse>> userHistory = new ConcurrentHashMap<>();
    private final Map<String, ExpiringList<String>> sessionContext = new ConcurrentHashMap<>();

    @Override
    public ChatResponse sendMessage(ChatRequest request) {
        String sessionId = (request.getSessionId() == null || request.getSessionId().isBlank())
                ? UUID.randomUUID().toString()
                : request.getSessionId();

        List<String> contextMessages = sessionContext
                .computeIfAbsent(sessionId, key -> new ExpiringList<>())
                .touchAndGet();
        String context = String.join("\n", contextMessages.stream().skip(Math.max(0, contextMessages.size() - 6)).toList());

        ChatIntent intent = chatbotEngine.detectIntent(request.getMessage());
        String reply = chatbotEngine.generateReply(request.getMessage(), context);

        contextMessages.add("User: " + request.getMessage());
        contextMessages.add("Bot: " + reply);

        ChatResponse response = ChatResponse.builder()
                .reply(reply)
                .sessionId(sessionId)
                .intent(intent.name())
                .timestamp(LocalDateTime.now())
                .build();

        if (request.getUserId() != null) {
            userHistory.computeIfAbsent(request.getUserId(), key -> new ExpiringList<>())
                    .touchAndGet()
                    .add(response);
        }

        return response;
    }

    @Override
    public List<ChatResponse> getChatHistory(Long userId) {
        ExpiringList<ChatResponse> history = userHistory.get(userId);
        if (history == null) {
            return Collections.emptyList();
        }
        return new ArrayList<>(history.touchAndGet());
    }

    @Override
    public void clearHistory(Long userId) {
        userHistory.remove(userId);
    }

    @Scheduled(fixedDelayString = "${chatbot.cleanup-interval-ms:300000}")
    public void cleanupExpiredChatState() {
        LocalDateTime now = LocalDateTime.now();
        userHistory.entrySet().removeIf(entry -> entry.getValue().isExpired(now, historyTtlMinutes));
        sessionContext.entrySet().removeIf(entry -> entry.getValue().isExpired(now, sessionTtlMinutes));
    }

    private static class ExpiringList<T> {
        private final List<T> items = new ArrayList<>();
        private LocalDateTime lastAccessAt = LocalDateTime.now();

        synchronized List<T> touchAndGet() {
            lastAccessAt = LocalDateTime.now();
            return items;
        }

        synchronized boolean isExpired(LocalDateTime now, long ttlMinutes) {
            return lastAccessAt.plusMinutes(ttlMinutes).isBefore(now);
        }
    }
}
