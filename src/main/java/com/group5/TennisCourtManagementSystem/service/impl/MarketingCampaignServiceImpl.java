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
        String reply = groqClient.generateReply(prompt);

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
        List<PromotionResponse> activePromotions = promotionService.getPromotionActive();
        List<Review> recentReviews = reviewRepository.findTop10ByOrderByCreatedAtDesc();
        List<Booking> recentBookings = bookingRepository.findTop10ByOrderByCreatedAtDesc();
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();

        String overview = String.format(Locale.US,
                "Dashboard: users=%s, bookingToday=%s, revenue=%s, completionRate=%s%%. User request: %s",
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
                .orElse("- ");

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
                "Khi đủ thông tin, hãy trả lời theo cấu trúc: Insight, Muc tieu, Doi tuong, Thong diep, Kenh trien khai, Ngan sach, KPI, Timeline, Voucher goi y, Buoc tiep theo.\n"
                +
                "Session title: " + session.getTitle() + "\n" +
                "Objective: " + nullSafe(session.getObjective()) + "\n" +
                "Conversation history: " + String.join("\n", recentMessages) + "\n" +
                "Factual data: overview=" + snapshot.overview() + "; promotions="
                + String.join(" || ", snapshot.activePromotions()) +
                "; reviews=" + String.join(" || ", snapshot.recentReviews()) +
                "; bookings=" + String.join(" || ", snapshot.recentBookings()) +
                "; courts=" + String.join(" || ", snapshot.activeCourts()) +
                "; bestPromotion=" + snapshot.bestPromotion() +
                "; topCourt=" + snapshot.topCourt() + "\n" +
                "User message: " + userMessage;
    }

    private List<String> buildHighlights(MarketingCampaignContextSnapshot snapshot) {
        List<String> highlights = new ArrayList<>();
        highlights.add(snapshot.overview());
        highlights.add("Top court: " + snapshot.topCourt());
        highlights.add("Voucher goi y: " + snapshot.bestPromotion());
        if (!snapshot.activePromotions().isEmpty()) {
            highlights.add("Khuyen mai: " + snapshot.activePromotions().get(0));
        }
        if (!snapshot.recentReviews().isEmpty()) {
            highlights.add("Review nổi bật: " + snapshot.recentReviews().get(0));
        }
        return highlights;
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
        String courtName = review.getCourt() == null ? "San" : review.getCourt().getName();
        String comment = review.getComment() == null ? "Khong co binh luan" : review.getComment();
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
}