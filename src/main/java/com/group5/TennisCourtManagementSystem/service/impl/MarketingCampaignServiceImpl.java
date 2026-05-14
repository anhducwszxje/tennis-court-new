package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.response.*;
import com.group5.TennisCourtManagementSystem.ai.GroqClient;
import com.group5.TennisCourtManagementSystem.ai.marketing.*;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.entity.Review;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.CourtRepository;
import com.group5.TennisCourtManagementSystem.repository.ReviewRepository;
import com.group5.TennisCourtManagementSystem.service.DashboardService;
import com.group5.TennisCourtManagementSystem.service.MarketingCampaignService;
import com.group5.TennisCourtManagementSystem.service.PromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MarketingCampaignServiceImpl implements MarketingCampaignService {

    private final GroqClient groqClient;
    private final PromotionService promotionService;
    private final DashboardService dashboardService;
    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final CourtRepository courtRepository;
    private final MarketingCampaignPdfService pdfService;

    @Value("${marketing-ai.session-ttl-minutes:2880}")
    private long sessionTtlMinutes;

    @Value("${marketing-ai.cleanup-interval-ms:300000}")
    private long cleanupIntervalMs;

    private final Map<String, MarketingCampaignSession> sessions = new ConcurrentHashMap<>();

    @Override
    public MarketingCampaignSessionResponse createSession(Long userId) {
        MarketingCampaignSession session = MarketingCampaignSession.builder()
                .sessionId(UUID.randomUUID().toString())
                .userId(userId)
                .title("Chiến dịch Marketing mới")
                .objective("")
                .build();
        sessions.put(session.getSessionId(), session);
        return MarketingCampaignSessionResponse.from(session);
    }

    @Override
    public List<MarketingCampaignSessionResponse> getSessions(Long userId) {
        return sessions.values().stream()
                .filter(session -> Objects.equals(session.getUserId(), userId))
                .sorted(Comparator.comparing(MarketingCampaignSession::getUpdatedAt).reversed())
                .map(MarketingCampaignSessionResponse::from)
                .toList();
    }

    @Override
    public MarketingCampaignSessionResponse getSession(Long userId, String sessionId) {
        return MarketingCampaignSessionResponse.from(resolveSession(userId, sessionId));
    }

    @Override
    public MarketingCampaignChatResponse sendMessage(Long userId, String sessionId, String message) {
        MarketingCampaignSession session = resolveSession(userId, sessionId);
        if (session.getObjective() == null || session.getObjective().isBlank()) {
            session.setObjective(message);
        }
        if (session.getTitle() == null || session.getTitle().isBlank()
                || "Chiến dịch Marketing mới".equals(session.getTitle())) {
            session.setTitle(buildTitle(message));
        }

        session.addMessage("USER", message);

        MarketingCampaignContextSnapshot snapshot = buildContextSnapshot(session, message);
        String prompt = buildPrompt(session, message, snapshot);
        String rawReply = groqClient.generateReply(prompt);
        String reply = ensureUsableReply(rawReply, snapshot, message);

        session.addMessage("AI", reply);
        session.setLastContextSnapshot(snapshot.overview());
        session.setFinalRecommendation(reply);

        return MarketingCampaignChatResponse.builder()
                .reply(reply)
                .sessionId(session.getSessionId())
                .timestamp(LocalDateTime.now())
                .canExport(session.getStatus() == MarketingCampaignStatus.FINALIZED
                        || session.getStatus() == MarketingCampaignStatus.EXPORTED)
                .contextHighlights(buildHighlights(snapshot))
                .session(MarketingCampaignSessionResponse.from(session))
                .build();
    }

    @Override
    public MarketingCampaignSessionResponse finalizeSession(Long userId, String sessionId) {
        MarketingCampaignSession session = resolveSession(userId, sessionId);
        session.setStatus(MarketingCampaignStatus.FINALIZED);
        session.setFinalizedAt(LocalDateTime.now());
        session.touch();
        return MarketingCampaignSessionResponse.from(session);
    }

    @Override
    public byte[] exportPdf(Long userId, String sessionId) {
        MarketingCampaignSession session = resolveSession(userId, sessionId);
        if (session.getStatus() == MarketingCampaignStatus.DRAFT) {
            session.setStatus(MarketingCampaignStatus.FINALIZED);
            session.setFinalizedAt(LocalDateTime.now());
        }
        MarketingCampaignContextSnapshot snapshot = buildContextSnapshot(session,
                session.getFinalRecommendation() == null ? "" : session.getFinalRecommendation());
        session.setStatus(MarketingCampaignStatus.EXPORTED);
        session.setExportedAt(LocalDateTime.now());
        session.touch();
        return pdfService.generate(session, snapshot);
    }

    @Scheduled(fixedDelayString = "${marketing-ai.cleanup-interval-ms:300000}")
    public void cleanupExpiredSessions() {
        LocalDateTime now = LocalDateTime.now();
        sessions.entrySet()
                .removeIf(entry -> entry.getValue().getUpdatedAt().plusMinutes(sessionTtlMinutes).isBefore(now));
    }

    private MarketingCampaignSession resolveSession(Long userId, String sessionId) {
        if (sessionId == null || sessionId.isBlank()) {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }
        MarketingCampaignSession session = sessions.get(sessionId);
        if (session == null || !Objects.equals(session.getUserId(), userId)) {
            throw new AppException(ErrorCode.MARKETING_CAMPAIGN_NOT_FOUND);
        }
        session.touch();
        return session;
    }

    private MarketingCampaignContextSnapshot buildContextSnapshot(MarketingCampaignSession session,
            String userMessage) {
        DashboardResponse dashboard = dashboardService.getDashboardStats(null, null);
        if (dashboard == null) {
            dashboard = DashboardResponse.builder().build();
        }

        List<PromotionResponse> activePromotions = safeList(promotionService.getPromotionActive());
        List<Review> recentReviews = safeList(reviewRepository.findTop10ByOrderByCreatedAtDesc());
        List<Booking> recentBookings = safeList(bookingRepository.findTop10ByOrderByCreatedAtDesc());
        List<Court> activeCourts = safeList(courtRepository.findByIsActiveTrueAndIsDeletedFalse());

        String overview = String.format(Locale.US,
                "Tổng quan: users=%s, đặt sân hôm nay=%s, doanh thu=%s, tỷ lệ hoàn thành=%s%%. Yêu cầu người dùng: %s",
                dashboard.getTotalUsers(),
                dashboard.getTotalBookingToday(),
                formatMoney(dashboard.getTotalRevenue()),
                dashboard.getCompletionRate(),
                userMessage);

        List<String> promotionLines = activePromotions.stream().limit(5).map(this::formatPromotion).toList();
        List<String> reviewLines = recentReviews.stream().limit(5).map(this::formatReview).toList();
        List<String> bookingLines = recentBookings.stream().limit(5).map(this::formatBooking).toList();
        List<String> courtLines = activeCourts.stream().limit(5).map(this::formatCourt).toList();

        String bestPromotion = activePromotions.stream()
                .sorted(Comparator
                        .comparing((PromotionResponse p) -> p.getDiscountValue() == null ? 0.0 : p.getDiscountValue())
                        .reversed())
                .map(this::formatPromotion)
                .findFirst()
                .orElse("-");

        String topCourt = dashboardService.getTopCourt(null, null);

        return new MarketingCampaignContextSnapshot(
                overview,
                promotionLines,
                reviewLines,
                bookingLines,
                courtLines,
                bestPromotion,
                topCourt);
    }

    private String buildPrompt(MarketingCampaignSession session, String userMessage,
            MarketingCampaignContextSnapshot snapshot) {
        List<String> recentMessages = session.getMessages().stream()
                .skip(Math.max(0, session.getMessages().size() - 8))
                .map(message -> message.getRole() + ": " + message.getContent())
                .toList();

        return "Bạn là chuyên gia marketing cho hệ thống đặt sân tennis. " +
                "Hãy tạo chiến dịch thực tế, bám sát dữ liệu thật, không tự bịa số liệu. " +
                "Khi đủ thông tin, hãy trả lời theo cấu trúc: Insight, Mục tiêu, Đối tượng, Thông điệp, Kênh triển khai, Ngân sách, KPI, Timeline, Voucher gợi ý, Bước tiếp theo.\n"
                +
                "Tiêu đề phiên: " + session.getTitle() + "\n" +
                "Mục tiêu: " + nullSafe(session.getObjective()) + "\n" +
                "Lịch sử hội thoại: " + String.join("\n", recentMessages) + "\n" +
                "Dữ liệu thực tế: overview=" + snapshot.overview() + "; promotions="
                + String.join(" || ", snapshot.activePromotions()) +
                "; reviews=" + String.join(" || ", snapshot.recentReviews()) +
                "; bookings=" + String.join(" || ", snapshot.recentBookings()) +
                "; courts=" + String.join(" || ", snapshot.activeCourts()) +
                "; bestPromotion=" + snapshot.bestPromotion() +
                "; topCourt=" + snapshot.topCourt() + "\n" +
                "Tin nhắn người dùng: " + userMessage;
    }

    private List<String> buildHighlights(MarketingCampaignContextSnapshot snapshot) {
        List<String> highlights = new ArrayList<>();
        highlights.add("Tổng quan: " + nullSafe(snapshot.overview()));
        highlights.add("Sân nổi bật: " + nullSafe(snapshot.topCourt()));
        highlights.add("Ưu đãi gợi ý: " + nullSafe(snapshot.bestPromotion()));
        if (!snapshot.activePromotions().isEmpty()) {
            highlights.add("Khuyến mãi: " + snapshot.activePromotions().get(0));
        }
        if (!snapshot.recentReviews().isEmpty()) {
            highlights.add("Đánh giá nổi bật: " + snapshot.recentReviews().get(0));
        }
        return highlights;
    }

    private String ensureUsableReply(String rawReply, MarketingCampaignContextSnapshot snapshot, String userMessage) {
        if (rawReply == null || rawReply.isBlank()) {
            return buildLocalMarketingReply(snapshot, userMessage);
        }

        String normalized = normalizeForComparison(rawReply);
        if (isSystemFallbackReply(normalized)) {
            return buildLocalMarketingReply(snapshot, userMessage);
        }

        return rawReply.trim();
    }

    private boolean isSystemFallbackReply(String normalizedReply) {
        return normalizedReply.contains("groq_api_key")
                || normalizedReply.contains("api groq")
                || normalizedReply.contains("chatbot ai dang tam tat")
                || normalizedReply.contains("chatbot dang o che do local")
                || normalizedReply.contains("dich vu ai")
                || normalizedReply.contains("he thong ai")
                || normalizedReply.contains("yeu cau chat hien tai khong hop le")
                || normalizedReply.contains("gap loi khi xu ly phan hoi ai");
    }

    private String buildLocalMarketingReply(MarketingCampaignContextSnapshot snapshot, String userMessage) {
        String topCourt = nullSafe(snapshot.topCourt());
        String bestPromotion = nullSafe(snapshot.bestPromotion());
        String focus = (userMessage == null || userMessage.isBlank()) ? "tăng booking và doanh thu" : userMessage.trim();
        String primaryChannel = snapshot.recentReviews().isEmpty() ? "Facebook + Zalo OA" : "social + remarketing theo review";

        return "Mục tiêu ưu tiên: " + focus + ". "
                + "Đề xuất triển khai 7 ngày, tập trung vào sân " + topCourt + " và ưu đãi " + bestPromotion + ". "
                + "Kênh gợi ý: " + primaryChannel + ", chia 3 giai đoạn (thu hút, chốt đơn, nhắc lại). "
                + "KPI theo dõi: booking mới, tỷ lệ chuyển đổi voucher, doanh thu theo khung giờ cao điểm.";
    }

    private String normalizeForComparison(String text) {
        if (text == null) {
            return "";
        }
        return Normalizer.normalize(text, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT);
    }

    private String buildTitle(String message) {
        if (message == null || message.isBlank()) {
            return "Chiến dịch Marketing mới";
        }
        String cleaned = message.trim().replaceAll("\\s+", " ");
        if (cleaned.length() <= 40) {
            return cleaned;
        }
        return cleaned.substring(0, 40).trim() + "...";
    }

    private String formatPromotion(PromotionResponse promotion) {
        String code = promotion.getPromotionCode() == null || promotion.getPromotionCode().isBlank() ? "-"
                : promotion.getPromotionCode();
        String value = promotion.getDiscountValue() == null ? "0"
                : String.format(Locale.US, "%.0f", promotion.getDiscountValue());
        String unit = promotion.getDiscountType() == null ? "" : promotion.getDiscountType().name();
        return code + " | " + value + " | " + unit;
    }

    private String formatReview(Review review) {
        String courtName = review.getCourt() == null ? "Sân" : review.getCourt().getName();
        String comment = review.getComment() == null ? "Không có bình luận" : review.getComment();
        if (comment.length() > 60) {
            comment = comment.substring(0, 57) + "...";
        }
        return courtName + " | " + review.getRating() + "/5 | " + comment;
    }

    private String formatBooking(Booking booking) {
        String courtName = booking.getCourt() == null ? "San" : booking.getCourt().getName();
        String start = booking.getStartTime() == null ? "-"
                : booking.getStartTime().format(DateTimeFormatter.ofPattern("dd/MM HH:mm"));
        return courtName + " | " + start + " | " + (booking.getStatus() == null ? "-" : booking.getStatus().name());
    }

    private String formatCourt(Court court) {
        return court.getName() + " | " + formatMoney(court.getPricePerHour());
    }

    private String formatMoney(Double value) {
        if (value == null) {
            return "0đ";
        }
        return String.format(Locale.US, "%,.0fđ", value);
    }

    private String nullSafe(String value) {
        return value == null || value.isBlank() ? "-" : value;
    }

    private <T> List<T> safeList(List<T> values) {
        return values == null ? List.of() : values;
    }
}
