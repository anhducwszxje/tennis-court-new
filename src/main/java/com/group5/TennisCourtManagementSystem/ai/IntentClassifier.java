package com.group5.TennisCourtManagementSystem.ai;

import org.springframework.stereotype.Component;

@Component
public class IntentClassifier {

    public ChatIntent classify(String message) {
        if (message == null || message.isBlank()) {
            return ChatIntent.GENERAL_INQUIRY;
        }

        String lowerCaseMessage = message.toLowerCase();

        if (containsAny(lowerCaseMessage, "đặt sân", "book court", "book sân", "booking")) {
            return ChatIntent.BOOK_COURT;
        }

        if (containsAny(lowerCaseMessage, "hủy booking", "hủy đặt", "cancel booking", "hủy sân")) {
            return ChatIntent.CANCEL_BOOKING;
        }

        if (containsAny(lowerCaseMessage, "giá", "bao nhiêu tiền", "price", "bảng giá")) {
            return ChatIntent.CHECK_PRICE;
        }

        if (containsAny(lowerCaseMessage, "voucher", "khuyến mãi", "giảm giá", "promo", "promotion", "mã giảm giá")) {
            return ChatIntent.CHECK_PROMOTION;
        }

        if (containsAny(lowerCaseMessage, "còn trống", "lịch trống", "available", "trống không")) {
            return ChatIntent.CHECK_AVAILABILITY;
        }

        return ChatIntent.GENERAL_INQUIRY;
    }

    private boolean containsAny(String source, String... keywords) {
        for (String keyword : keywords) {
            if (source.contains(keyword)) {
                return true;
            }
        }
        return false;
    }
}
