package com.group5.TennisCourtManagementSystem.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ChatbotEngine {

    private final GroqClient groqClient;
    private final IntentClassifier intentClassifier;

    public ChatIntent detectIntent(String message) {
        return intentClassifier.classify(message);
    }

    public String generateReply(String message, String conversationContext) {
        ChatIntent intent = intentClassifier.classify(message);

        String systemPrompt = "Bạn là trợ lý Tennis Court Management System. Trả lời ngắn gọn, rõ ràng, thân thiện bằng tiếng Việt. " +
                "Nếu không chắc dữ liệu, hãy nói rõ cần kiểm tra thêm.";

        String intentPrompt = switch (intent) {
            case BOOK_COURT -> "Người dùng đang muốn đặt sân. Hướng dẫn các bước đặt sân nhanh.";
            case CANCEL_BOOKING -> "Người dùng muốn hủy đặt sân. Giải thích điều kiện hủy rõ ràng.";
            case CHECK_PRICE -> "Người dùng muốn hỏi giá sân. Trả lời dạng dễ đọc và khuyến khích kiểm tra theo giờ cụ thể.";
            case CHECK_AVAILABILITY -> "Người dùng muốn kiểm tra lịch trống. Gợi ý kiểm tra theo ngày và khung giờ cụ thể.";
            case GENERAL_INQUIRY -> "Trả lời như trợ lý chăm sóc khách hàng cho hệ thống đặt sân tennis.";
        };

        String prompt = systemPrompt + "\n" +
                "Ngữ cảnh hội thoại gần đây: " + (conversationContext == null ? "(trống)" : conversationContext) + "\n" +
                "Ý định: " + intent.name() + " - " + intentPrompt + "\n" +
                "Tin nhắn người dùng: " + message;

        return groqClient.generateReply(prompt);
    }
}
