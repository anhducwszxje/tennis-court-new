package com.group5.TennisCourtManagementSystem.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.group5.TennisCourtManagementSystem.config.GroqConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class GroqClient {

    private static final String GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
    private static final String QUOTA_FALLBACK_MESSAGE = "He thong AI dang qua tai hoac tai khoan chua du so du. Ban thu lai sau it phut nhe.";

    private final GroqConfig groqConfig;
    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate = new RestTemplate();

    public String generateReply(String prompt) {
        if (!groqConfig.isEnabled()) {
            return "Chatbot AI đang tạm tắt. Vui lòng thử lại sau hoặc liên hệ quản trị viên.";
        }

        if (groqConfig.getApiKey() == null || groqConfig.getApiKey().isBlank() ||
                "your-groq-api-key".equals(groqConfig.getApiKey())) {
            return "Chatbot đang ở chế độ local. Vui lòng cấu hình GROQ_API_KEY để nhận phản hồi AI đầy đủ.";
        }

        String model = (groqConfig.getModel() == null || groqConfig.getModel().isBlank())
                ? "llama-3.1-8b-instant"
                : groqConfig.getModel().trim();

        Map<String, Object> requestBody = Map.of(
                "model", model,
                "messages", List.of(Map.of("role", "user", "content", prompt)),
                "max_tokens", groqConfig.getMaxTokens(),
                "temperature", 0.4
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(groqConfig.getApiKey());

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(GROQ_ENDPOINT, HttpMethod.POST, requestEntity, String.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return extractReply(response.getBody());
            }
        } catch (HttpClientErrorException.TooManyRequests ex) {
            log.warn("Groq hit rate limit (429): {}", ex.getMessage());
            return QUOTA_FALLBACK_MESSAGE;
        } catch (HttpClientErrorException.Forbidden | HttpClientErrorException.Unauthorized ex) {
            log.error("Groq API key is invalid or unauthorized: {}", ex.getMessage());
            return "API Groq không hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra GROQ_API_KEY.";
        } catch (HttpClientErrorException ex) {
            if (ex.getStatusCode() == HttpStatus.PAYMENT_REQUIRED) {
                log.warn("Groq account has insufficient balance (402): {}", ex.getMessage());
                return QUOTA_FALLBACK_MESSAGE;
            }
            log.warn("Groq call failed with client error: {}", ex.getMessage());
            return "Yeu cau chat hien tai khong hop le. Ban thu rut gon noi dung va thu lai nhe.";
        } catch (HttpServerErrorException | ResourceAccessException ex) {
            log.warn("Groq service temporary unavailable: {}", ex.getMessage());
            return "Dich vu AI dang tam thoi khong on dinh. Ban thu lai sau it phut nhe.";
        } catch (Exception ex) {
            log.error("Groq unexpected error", ex);
            return "Mình gặp lỗi khi xử lý phản hồi AI. Bạn thử lại giúp mình nhé.";
        }

        return QUOTA_FALLBACK_MESSAGE;
    }

    private String extractReply(String rawJson) {
        try {
            JsonNode textNode = objectMapper.readTree(rawJson)
                    .path("choices")
                    .path(0)
                    .path("message")
                    .path("content");

            if (textNode.isMissingNode() || textNode.asText().isBlank()) {
                return "Mình chưa có đủ dữ liệu để trả lời câu hỏi này. Bạn có thể mô tả rõ hơn không?";
            }

            return textNode.asText();
        } catch (Exception ex) {
            log.error("Failed to parse Groq response", ex);
            return "Mình gặp lỗi khi xử lý phản hồi AI. Bạn thử lại giúp mình nhé.";
        }
    }
}


