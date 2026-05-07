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

    public String generateReplyWithFacts(
            String message,
            String conversationContext,
            ChatIntent intent,
            String factualData,
            String deterministicAnswer
    ) {
        String systemPrompt = "Bạn là trợ lý Tennis Court Management System. " +
            "QUY TẮC BẮT BUỘC: Thông tin về sân (tên sân, giá sân, địa chỉ, loại sân, lịch trống, số lượng sân) " +
            "phải lấy đúng từ FACT_DATA, tuyệt đối không bịa hay suy đoán. " +
            "Với câu hỏi dịch vụ chung/tư vấn sở thích/chăm sóc khách hàng, bạn được phép trả lời linh hoạt, " +
            "thân thiện và thuyết phục để làm khách hàng hài lòng, nhưng không được gắn số liệu hoặc chính sách cụ thể nếu FACT_DATA không có. " +
            "Nếu thiếu dữ liệu cần thiết hoặc câu hỏi nằm ngoài dữ liệu đã truy xuất, phải dùng EXACT_FALLBACK_ANSWER nguyên văn.";

        String prompt = systemPrompt + "\n" +
                "INTENT: " + intent.name() + "\n" +
                "CONTEXT: " + (conversationContext == null || conversationContext.isBlank() ? "(trống)" : conversationContext) + "\n" +
                "USER_MESSAGE: " + message + "\n" +
                "FACT_DATA:\n" + (factualData == null || factualData.isBlank() ? "(không có)" : factualData) + "\n" +
                "EXACT_FALLBACK_ANSWER:\n" + deterministicAnswer + "\n" +
                "Yêu cầu đầu ra: 2-5 câu tiếng Việt, tự nhiên, lịch sự, ưu tiên hữu ích và tạo thiện cảm. " +
                "Nếu có dữ liệu sân thì nêu đúng dữ liệu trước, sau đó mới gợi ý hành động. " +
                "Tránh văn phong máy móc/khuôn mẫu; dùng ngôn ngữ hội thoại tự nhiên. " +
                "KHÔNG mở đầu bằng các cụm như 'Tôi hiểu bạn muốn...', 'Theo thông tin từ FACT_DATA...'. " +
                "Chỉ nêu 'theo dữ liệu hệ thống' khi thực sự cần làm rõ nguồn dữ liệu.";

        String llmReply = groqClient.generateReply(prompt);
        if (llmReply == null || llmReply.isBlank()) {
            return deterministicAnswer;
        }

        // Nếu trả về thông điệp hệ thống/fallback từ client AI, giữ câu trả lời dữ liệu thật.
        if (llmReply.contains("Chatbot AI đang tạm tắt")
                || llmReply.contains("Chatbot đang ở chế độ local")
                || llmReply.contains("Dich vu AI")
                || llmReply.contains("He thong AI")) {
            return deterministicAnswer;
        }

        // Chặn nội dung placeholder/hallucination và luôn ưu tiên câu trả lời dữ liệu thật.
        String normalizedReply = llmReply.toLowerCase();
        if (normalizedReply.contains("[địa chỉ")
                || normalizedReply.contains("[dia chi")
                || normalizedReply.contains("[địa điểm")
                || normalizedReply.contains("[dia diem")
                || normalizedReply.contains("placeholder")) {
            return deterministicAnswer;
        }

        String polishedReply = sanitizeBoilerplatePhrases(llmReply).trim();
        if (polishedReply.isBlank()) {
            return deterministicAnswer;
        }

        return polishedReply;
    }

    private String sanitizeBoilerplatePhrases(String reply) {
        if (reply == null || reply.isBlank()) {
            return "";
        }

        String cleaned = reply.trim();

        String[] prefixes = new String[] {
                "Tôi hiểu bạn muốn hỏi về ",
                "Tôi hiểu bạn muốn hỏi ",
                "Mình hiểu bạn muốn hỏi về ",
                "Mình hiểu bạn muốn hỏi ",
                "Theo thông tin từ FACT_DATA, ",
                "Theo thông tin từ FACT_DATA ",
                "Theo FACT_DATA, ",
                "Theo FACT_DATA "
        };

        boolean changed;
        do {
            changed = false;
            for (String prefix : prefixes) {
                if (cleaned.startsWith(prefix)) {
                    cleaned = cleaned.substring(prefix.length()).trim();
                    changed = true;
                }
            }
        } while (changed);

        if (cleaned.startsWith(",")) {
            cleaned = cleaned.substring(1).trim();
        }

        // Đưa ký tự đầu về chữ hoa sau khi loại bỏ tiền tố cứng.
        if (!cleaned.isBlank()) {
            cleaned = Character.toUpperCase(cleaned.charAt(0)) + cleaned.substring(1);
        }

        return cleaned;
    }

    public String generateReply(String message, String conversationContext) {
        return generateReply(message, conversationContext, null);
    }

    public String generateReply(String message, String conversationContext, String factualContext) {
        ChatIntent intent = intentClassifier.classify(message);

        String systemPrompt = "Bạn là trợ lý Tennis Court Management System. Trả lời ngắn gọn, rõ ràng, thân thiện bằng tiếng Việt. " +
                "Chỉ sử dụng dữ liệu được cung cấp trong ngữ cảnh. Nếu không chắc dữ liệu, hãy nói rõ cần kiểm tra thêm. " +
                "Khi có khuyến mãi phù hợp, ưu tiên gợi ý mã giảm giá có khả năng áp dụng cao nhất.";

        String intentPrompt = switch (intent) {
            case BOOK_COURT -> "Người dùng đang muốn đặt sân. Hướng dẫn các bước đặt sân nhanh.";
            case CANCEL_BOOKING -> "Người dùng muốn hủy đặt sân. Giải thích điều kiện hủy rõ ràng.";
            case CHECK_PRICE -> "Người dùng muốn hỏi giá sân. Trả lời dạng dễ đọc và khuyến khích kiểm tra theo giờ cụ thể.";
            case CHECK_PROMOTION -> "Người dùng muốn hỏi voucher/khuyến mãi. Gợi ý mã giảm giá phù hợp nhất và nêu điều kiện áp dụng.";
            case CHECK_AVAILABILITY -> "Người dùng muốn kiểm tra lịch trống. Gợi ý kiểm tra theo ngày và khung giờ cụ thể.";
            case GENERAL_INQUIRY -> "Trả lời như trợ lý chăm sóc khách hàng cho hệ thống đặt sân tennis.";
        };

        String prompt = systemPrompt + "\n" +
                "Ngữ cảnh hội thoại gần đây: " + (conversationContext == null ? "(trống)" : conversationContext) + "\n" +
                "Dữ liệu thực tế từ hệ thống: " + (factualContext == null ? "(trống)" : factualContext) + "\n" +
                "Ý định: " + intent.name() + " - " + intentPrompt + "\n" +
                "Tin nhắn người dùng: " + message;

        return groqClient.generateReply(prompt);
    }
}
