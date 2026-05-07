package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.ChatRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ChatResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.PromotionResponse;
import com.group5.TennisCourtManagementSystem.ai.ChatIntent;
import com.group5.TennisCourtManagementSystem.ai.ChatbotEngine;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.entity.Review;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.CourtRepository;
import com.group5.TennisCourtManagementSystem.repository.ReviewRepository;
import com.group5.TennisCourtManagementSystem.service.ChatbotService;
import com.group5.TennisCourtManagementSystem.service.PromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatbotServiceImpl implements ChatbotService {

    private final ChatbotEngine chatbotEngine;
    private final PromotionService promotionService;
    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final CourtRepository courtRepository;

    private static final Pattern ISO_DATE_PATTERN = Pattern.compile("\\b(\\d{4})-(\\d{1,2})-(\\d{1,2})\\b");
    private static final Pattern VN_DATE_PATTERN = Pattern.compile("\\b(\\d{1,2})[/-](\\d{1,2})(?:[/-](\\d{4}))?\\b");
    private static final Pattern TIME_RANGE_PATTERN = Pattern.compile(
            "(\\d{1,2})(?:[:h](\\d{2}))?\\s*(?:-|đến|to)\\s*(\\d{1,2})(?:[:h](\\d{2}))?"
    );

    private static final DateTimeFormatter DISPLAY_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DISPLAY_TIME = DateTimeFormatter.ofPattern("HH:mm");

    @Value("${chatbot.history-ttl-minutes:1440}")
    private long historyTtlMinutes;

    @Value("${chatbot.session-ttl-minutes:240}")
    private long sessionTtlMinutes;

    @Value("${chatbot.llm-rewrite-enabled:true}")
    private boolean llmRewriteEnabled;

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
        DataDrivenReply dataDrivenReply = buildDataDrivenReply(intent, request.getMessage());

        String reply;
        if (shouldUseLlmRewrite(request.getMessage(), intent)) {
            reply = chatbotEngine.generateReplyWithFacts(
                    request.getMessage(),
                    context,
                    intent,
                    dataDrivenReply.factualPayload(),
                    dataDrivenReply.deterministicReply()
            );
        } else {
            // Với truy vấn dữ liệu nghiệp vụ, luôn trả deterministic để tránh bịa dữ liệu.
            reply = dataDrivenReply.deterministicReply();
        }

        reply = enforceGroundedFallback(request.getMessage(), intent, dataDrivenReply, reply);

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

    private String buildFactualContext(ChatIntent intent) {
        StringBuilder builder = new StringBuilder();

        List<PromotionResponse> activePromotions = promotionService.getPromotionActive();
        if (!activePromotions.isEmpty()) {
            builder.append("Khuyen mai active: ")
                    .append(activePromotions.stream()
                            .limit(5)
                            .map(this::formatPromotion)
                            .collect(Collectors.joining(" | ")))
                    .append('.');
        }

        List<Review> recentReviews = reviewRepository.findTop10ByOrderByCreatedAtDesc();
        if (!recentReviews.isEmpty()) {
            builder.append(" Danh gia gan day: ")
                    .append(recentReviews.stream()
                            .limit(3)
                            .map(this::formatReview)
                            .collect(Collectors.joining(" | ")))
                    .append('.');
        }

        List<Booking> recentBookings = bookingRepository.findTop10ByOrderByCreatedAtDesc();
        if (!recentBookings.isEmpty()) {
            builder.append(" Dat san gan day: ")
                    .append(recentBookings.stream()
                            .limit(3)
                            .map(this::formatBooking)
                            .collect(Collectors.joining(" | ")))
                    .append('.');
        }

        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        if (!activeCourts.isEmpty()) {
            builder.append(" San hoat dong: ")
                    .append(activeCourts.stream()
                            .limit(5)
                            .map(court -> court.getName() + "(" + formatMoney(court.getPricePerHour()) + "/gio)")
                            .collect(Collectors.joining(", ")))
                    .append('.');
        }

        if (intent == ChatIntent.CHECK_PROMOTION) {
            builder.append(" Uu tien tra loi ve voucher co the ap dung duoc va dieu kien su dung.");
        }

        return builder.toString();
    }

    private String formatPromotion(PromotionResponse promotion) {
        String typeLabel = promotion.getDiscountType() == null ? "uu dai" : promotion.getDiscountType().name();
        String valueLabel = promotion.getDiscountType() != null && promotion.getDiscountType().name().equals("PERCENTAGE")
                ? String.format(Locale.US, "%.0f%%", promotion.getDiscountValue() == null ? 0.0 : promotion.getDiscountValue())
                : formatMoney(promotion.getDiscountValue());
        String code = promotion.getPromotionCode() == null || promotion.getPromotionCode().isBlank() ? "-" : promotion.getPromotionCode();
        return code + " | " + typeLabel + " | " + valueLabel;
    }

    private String formatReview(Review review) {
        String courtName = review.getCourt() == null ? "San" : review.getCourt().getName();
        String comment = review.getComment() == null ? "Khong co binh luan" : review.getComment();
        if (comment.length() > 80) {
            comment = comment.substring(0, 77) + "...";
        }
        return courtName + " | " + review.getRating() + "/5 | " + comment;
    }

    private String formatBooking(Booking booking) {
        String courtName = booking.getCourt() == null ? "San" : booking.getCourt().getName();
        String start = booking.getStartTime() == null ? "-" : booking.getStartTime().format(DateTimeFormatter.ofPattern("dd/MM HH:mm"));
        String status = booking.getStatus() == null ? "-" : booking.getStatus().name();
        return courtName + " | " + start + " | " + status;
    }

    private String formatMoney(Double value) {
        if (value == null) {
            return "0đ";
        }
        return String.format(Locale.US, "%,.0fđ", value);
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

    private DataDrivenReply buildDataDrivenReply(ChatIntent intent, String message) {
        if (isReviewRequest(message)) {
            return buildReviewReply(message);
        }
        if (isCourtPriceByNameRequest(message)) {
            return buildCourtPriceByNameReply(message);
        }
        if (isMostExpensiveRequest(message)) {
            return buildMostExpensivePriceReply(message);
        }
        if (isCheapestRequest(message)) {
            return intent == ChatIntent.BOOK_COURT
                    ? buildCheapestBookingReply(message)
                    : buildCheapestPriceReply();
        }
        if (isSurfaceTypeRequest(message)) {
            return buildSurfaceTypeReply();
        }
        if (isPriceListRequest(message)) {
            return buildCourtPriceListReply();
        }
        if (isCompareAllCourtsRequest(message)) {
            return buildCompareAllCourtsReply();
        }
        if (isCourtListRequest(message)) {
            return buildCourtListReply(message);
        }
        if (isCourtDetailRequest(message)) {
            return buildCourtDetailReply(message);
        }
        if (isAddressRequest(message)) {
            return buildCourtAddressReply(message);
        }
        if (isCourtReferenceOnly(message)) {
            return buildCourtDetailReply(message);
        }

        return switch (intent) {
            case CHECK_PRICE -> buildPriceReply();
            case CHECK_PROMOTION -> buildPromotionReply();
            case CHECK_AVAILABILITY -> buildAvailabilityReply(message, false);
            case BOOK_COURT -> buildAvailabilityReply(message, true);
            case CANCEL_BOOKING -> new DataDrivenReply(
                    "CancellationPolicy: miễn phí hủy trước 2 giờ so với thời điểm bắt đầu.",
                    "Bạn có thể vào mục My Bookings để hủy lịch. Hệ thống hỗ trợ hủy miễn phí trước 2 giờ so với giờ bắt đầu."
            );
            case GENERAL_INQUIRY -> buildGeneralInquiryReply(message);
        };
    }

    private boolean shouldUseLlmRewrite(String message, ChatIntent intent) {
        if (!llmRewriteEnabled) {
            return false;
        }
        // Dùng LLM để diễn đạt tự nhiên cho mọi intent, nhưng nội dung vẫn bị khóa bởi FACT_DATA.
        return true;
    }

    private String enforceGroundedFallback(String message, ChatIntent intent, DataDrivenReply dataDrivenReply, String currentReply) {
        if (!shouldForceNoInfoReply(message, intent, dataDrivenReply)) {
            return currentReply;
        }
        return buildNoInfoWithSimilarTopics(intent);
    }

    private boolean shouldForceNoInfoReply(String message, ChatIntent intent, DataDrivenReply dataDrivenReply) {
        if (message == null || message.isBlank() || dataDrivenReply == null) {
            return false;
        }

        String factual = safeLower(dataDrivenReply.factualPayload());
        String deterministic = safeLower(dataDrivenReply.deterministicReply());
        boolean looksLikeNoData = factual.contains("courthint: none")
                || factual.contains("activecourtscount: 0")
                || factual.contains("activecourtswithprice: 0")
                || factual.contains("surfacetypes: none")
                || factual.contains("addressavailablecourts: 0")
                || factual.contains("cheapestavailability: no-slot-available")
                || deterministic.contains("chưa có")
                || deterministic.contains("không có")
                || deterministic.contains("khong co")
                || deterministic.contains("chưa xác định")
                || deterministic.contains("vui lòng cho mình tên sân cụ thể")
                || deterministic.contains("vui long cho minh ten san cu the");

        if (looksLikeNoData) {
            return true;
        }

        if (intent == ChatIntent.GENERAL_INQUIRY && !isSupportedDomainTopic(message)) {
            return true;
        }

        return false;
    }

    private boolean isSupportedDomainTopic(String message) {
        String normalized = normalizeForSearch(message);
        return normalized.contains("san")
                || normalized.contains("gia")
                || normalized.contains("review")
                || normalized.contains("danh gia")
                || normalized.contains("rating")
                || normalized.contains("khuyen mai")
                || normalized.contains("uu dai")
                || normalized.contains("voucher")
                || normalized.contains("dat san")
                || normalized.contains("lich trong")
                || normalized.contains("huy lich")
                || normalized.contains("dia chi")
                || normalized.contains("mat san")
                || normalized.contains("so sanh")
                || normalized.contains("thong tin san");
    }

    private String buildNoInfoWithSimilarTopics(ChatIntent intent) {
        String suggestions = switch (intent) {
            case CHECK_PRICE -> "Bạn có thể hỏi: giá các sân hiện có, sân rẻ nhất, hoặc so sánh giá từng sân.";
            case CHECK_AVAILABILITY, BOOK_COURT -> "Bạn có thể hỏi: lịch trống theo ngày/khung giờ, hoặc sân nào còn trống hôm nay.";
            case CHECK_PROMOTION -> "Bạn có thể hỏi: khuyến mãi đang hoạt động, mã giảm giá đang áp dụng, hoặc ưu đãi theo khung giờ.";
            case CANCEL_BOOKING -> "Bạn có thể hỏi: điều kiện hủy lịch, thời hạn hủy miễn phí, hoặc cách thao tác trong My Bookings.";
            case GENERAL_INQUIRY -> "Bạn có thể hỏi: giá sân, lịch trống, chi tiết sân (giá/địa chỉ/mặt sân), hoặc khuyến mãi hiện có.";
        };

        return "Hiện mình không có đủ thông tin chính xác trong dữ liệu hệ thống để trả lời yêu cầu này. " + suggestions;
    }

    private String safeLower(String value) {
        return value == null ? "" : value.toLowerCase(Locale.ROOT);
    }

    private DataDrivenReply buildGeneralInquiryReply(String message) {
        if (isBlank(message)) {
            return new DataDrivenReply(
                "Capabilities: đặt sân, kiểm tra giá, kiểm tra lịch trống theo ngày và khung giờ.",
                "Mình sẵn sàng hỗ trợ. Bạn muốn hỏi về giá sân, lịch trống hay thông tin chi tiết sân nào?"
            );
        }

        String normalized = normalizeForSearch(message);
        if (normalized.equals("tra loi") || normalized.equals("dau roi") || normalized.equals("ay")) {
            return new DataDrivenReply(
                "AssistantStatus: online",
                "Mình vẫn ở đây và đang xử lý realtime. Bạn nêu rõ giúp mình câu hỏi cần tra cứu nhé."
            );
        }

            // Với câu hỏi dịch vụ chung (không yêu cầu dữ liệu sân cụ thể), cho phép trả lời mềm mại hơn.
            if (!isDataQueryMessage(message)) {
                String factual = "Mode: FLEXIBLE_CUSTOMER_CARE\n" +
                        "Rule: Thông tin về sân (tên/giá/địa chỉ/lịch/loại sân) chỉ được nêu khi có trong FACT_DATA.\n" +
                        "Rule: Với câu hỏi tư vấn/chăm sóc khách, ưu tiên văn phong thân thiện, tích cực, tạo thiện cảm.\n" +
                        "UserQuestion: " + message;

            String deterministic = buildFlexibleServiceReply(normalized);

                return new DataDrivenReply(factual, deterministic);
            }

        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                "ActiveCourtsCount: 0",
                "Hiện chưa có sân hoạt động trong hệ thống để mình tra cứu chi tiết."
            );
        }

        LocalDate targetDate = parseDateFromMessage(message);
        List<TimeSlot> slots = parseTimeSlotsFromMessage(message);
        if (slots.isEmpty()) {
            slots = List.of(defaultSlots().get(0));
        }

        TimeSlot firstSlot = slots.get(0);
        LocalDateTime start = LocalDateTime.of(targetDate, firstSlot.start());
        LocalDateTime end = LocalDateTime.of(targetDate, firstSlot.end());

        Set<Long> occupiedCourtIds = bookingRepository.findOverlappingBookingsInRange(start, end)
            .stream()
            .filter(booking -> booking.getCourt() != null && booking.getCourt().getId() != null)
            .map(booking -> booking.getCourt().getId())
            .collect(Collectors.toSet());

        List<Court> availableCourts = activeCourts.stream()
            .filter(court -> !occupiedCourtIds.contains(court.getId()))
            .sorted(Comparator
                .comparing(Court::getPricePerHour, Comparator.nullsLast(Double::compareTo))
                .thenComparing(court -> court.getName() == null ? "" : court.getName()))
            .toList();

        List<String> surfaceTypes = activeCourts.stream()
            .map(Court::getSurfaceType)
            .filter(type -> !isBlank(type))
            .distinct()
            .sorted(String::compareToIgnoreCase)
            .toList();

        double minPrice = activeCourts.stream()
            .map(Court::getPricePerHour)
            .filter(Objects::nonNull)
            .min(Double::compareTo)
            .orElse(0d);

        double maxPrice = activeCourts.stream()
            .map(Court::getPricePerHour)
            .filter(Objects::nonNull)
            .max(Double::compareTo)
            .orElse(0d);

        List<String> sampleCourts = activeCourts.stream()
            .sorted(Comparator
                .comparing(Court::getPricePerHour, Comparator.nullsLast(Double::compareTo))
                .thenComparing(court -> court.getName() == null ? "" : court.getName()))
            .limit(8)
            .map(court -> {
                String name = isBlank(court.getName()) ? "(chưa đặt tên)" : court.getName();
                String price = court.getPricePerHour() == null ? "chưa cập nhật" : String.format("%.0f VND/giờ", court.getPricePerHour());
                String surface = isBlank(court.getSurfaceType()) ? "chưa cập nhật" : court.getSurfaceType();
                String address = isBlank(court.getAddress()) ? "chưa cập nhật" : court.getAddress();
                return "- " + name + " | Giá: " + price + " | Mặt sân: " + surface + " | Địa chỉ: " + address;
            })
            .toList();

        String factual = "UserQuestion: " + message + "\n" +
            "TargetDate: " + targetDate.format(DISPLAY_DATE) + "\n" +
            "ReferenceSlot: " + formatSlot(firstSlot) + "\n" +
            "ActiveCourtsCount: " + activeCourts.size() + "\n" +
            "AvailableCourtsInReferenceSlot: " + availableCourts.size() + "\n" +
            "PriceRangeVNDPerHour: " + String.format("%.0f - %.0f", minPrice, maxPrice) + "\n" +
            "SurfaceTypes: " + (surfaceTypes.isEmpty() ? "(chưa có)" : String.join(", ", surfaceTypes)) + "\n" +
            "SampleCourts:\n" + String.join("\n", sampleCourts);

        String deterministic = "Mình đã lấy dữ liệu realtime: hiện có " + activeCourts.size() +
            " sân hoạt động, khoảng giá " + String.format("%.0f", minPrice) + "-" + String.format("%.0f", maxPrice) +
            " VND/giờ, và khung " + formatSlot(firstSlot) + " ngày " + targetDate.format(DISPLAY_DATE) +
            " còn " + availableCourts.size() + " sân trống. Bạn muốn mình trả lời theo hướng nào: giá, lịch trống, hay so sánh chi tiết từng sân?";

        return new DataDrivenReply(factual, deterministic);
    }

    private String buildFlexibleServiceReply(String normalizedMessage) {
        if (normalizedMessage.contains("bao hanh") || normalizedMessage.contains("chinh sach")) {
            return "Mình hiểu bạn quan tâm đến chính sách dịch vụ, và đây là điểm rất quan trọng. " +
                    "Mình có thể hỗ trợ bạn nắm nhanh các chính sách liên quan đến đặt sân, đổi lịch, hủy lịch và hoàn tiền theo từng tình huống cụ thể. " +
                    "Bạn muốn mình đi theo trường hợp nào để tư vấn rõ và dễ áp dụng nhất?";
        }

        if (normalizedMessage.contains("so thich") || normalizedMessage.contains("tu van") || normalizedMessage.contains("goi y")) {
            return "Rất vui được tư vấn theo sở thích của bạn. " +
                    "Mình có thể gợi ý theo tiêu chí bạn quan tâm như yên tĩnh, vị trí thuận tiện, mức giá phù hợp hoặc khung giờ ít đông. " +
                    "Bạn ưu tiên tiêu chí nào trước để mình đề xuất sát nhu cầu nhất?";
        }

        if (normalizedMessage.contains("khuyen mai") || normalizedMessage.contains("uu dai") || normalizedMessage.contains("giam gia")) {
            return "Cảm ơn bạn đã quan tâm đến ưu đãi, lựa chọn rất hợp lý để tối ưu chi phí. " +
                    "Mình có thể hỗ trợ bạn kiểm tra các gợi ý đặt sân theo mức giá tốt trong khung giờ phù hợp. " +
                    "Bạn muốn mình ưu tiên khung giờ nào để mình tư vấn nhanh nhất?";
        }

        if (normalizedMessage.contains("cam on") || normalizedMessage.contains("ok") || normalizedMessage.contains("duoc")) {
            return "Rất vui được hỗ trợ bạn. " +
                    "Khi nào bạn cần, mình có thể giúp kiểm tra sân trống, giá sân hoặc gợi ý sân phù hợp ngay theo thời gian thực.";
        }

        return "Cảm ơn bạn đã chia sẻ. Mình rất sẵn sàng hỗ trợ theo cách nhanh gọn và đúng nhu cầu của bạn. " +
                "Bạn có thể nói mục tiêu chính của mình (tiết kiệm chi phí, giờ đẹp, sân gần, hay chất lượng sân) để mình tư vấn sát nhất nhé.";
    }

    private DataDrivenReply buildPromotionReply() {
        List<PromotionResponse> activePromotions = promotionService.getPromotionActive();
        if (activePromotions.isEmpty()) {
            return new DataDrivenReply(
                    "ActivePromotions: 0",
                    "Hiện tại chưa có khuyến mãi nào đang hoạt động. Bạn có thể quay lại sau hoặc xem các chương trình khác khi hệ thống cập nhật."
            );
        }

        List<String> promotionLines = activePromotions.stream()
                .limit(5)
                .map(this::formatPromotion)
                .toList();

        String factual = "ActivePromotions: " + activePromotions.size() + "\n" +
                "PromotionList:\n" + String.join("\n", promotionLines);

        String deterministic = "Hiện có " + activePromotions.size() + " khuyến mãi đang hoạt động:\n" +
                String.join("\n", promotionLines) +
                "\nBạn muốn mình kiểm tra khuyến mãi nào áp dụng cho một sân hoặc một khung giờ cụ thể không?";

        return new DataDrivenReply(factual, deterministic);
    }

    private boolean isDataQueryMessage(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return normalized.contains("giá")
                || normalized.contains("gia")
                || normalized.contains("review")
                || normalized.contains("danh gia")
                || normalized.contains("rating")
                || normalized.contains("sao")
                || normalized.contains("rẻ")
                || normalized.contains("re")
                || normalized.contains("đắt")
                || normalized.contains("dat nhat")
                || normalized.contains("trống")
                || normalized.contains("trong")
                || normalized.contains("địa chỉ")
                || normalized.contains("dia chi")
                || normalized.contains("chi tiết")
                || normalized.contains("chi tiet")
                || normalized.contains("sân nào")
                || normalized.contains("san nao")
                || normalized.contains("liệt kê")
                || normalized.contains("liet ke")
                || normalized.contains("loại sân")
                || normalized.contains("loai san")
                || normalized.contains("hien co")
                || TIME_RANGE_PATTERN.matcher(normalized).find();
    }

    private DataDrivenReply buildPriceReply() {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                    "ActiveCourtsCount: 0",
                    "Hiện tại chưa có sân đang hoạt động để báo giá. Bạn vui lòng liên hệ quản trị viên để kiểm tra thêm."
            );
        }

        double minPrice = activeCourts.stream()
                .map(Court::getPricePerHour)
                .filter(Objects::nonNull)
                .min(Double::compareTo)
                .orElse(0d);

        double maxPrice = activeCourts.stream()
                .map(Court::getPricePerHour)
                .filter(Objects::nonNull)
                .max(Double::compareTo)
                .orElse(0d);

        List<String> courtPriceLines = activeCourts.stream()
                .sorted(Comparator.comparing(Court::getPricePerHour, Comparator.nullsLast(Double::compareTo)))
                .limit(8)
                .map(court -> String.format("- %s: %.0f VND/giờ", court.getName(), court.getPricePerHour() == null ? 0d : court.getPricePerHour()))
                .toList();

        String factual = "ActiveCourtsCount: " + activeCourts.size() + "\n" +
                "PriceRangeVNDPerHour: " + String.format("%.0f - %.0f", minPrice, maxPrice) + "\n" +
                "SampleCourtPrices:\n" + String.join("\n", courtPriceLines);

        String deterministic = "Hiện có " + activeCourts.size() + " sân đang hoạt động, giá dao động từ " +
                String.format("%.0f", minPrice) + " đến " + String.format("%.0f", maxPrice) +
                " VND/giờ. Bạn muốn mình kiểm tra chi tiết giá theo tên sân nào?";

        return new DataDrivenReply(factual, deterministic);
    }

    private DataDrivenReply buildCheapestPriceReply() {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse().stream()
                .filter(court -> court.getPricePerHour() != null)
                .toList();

        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                    "ActiveCourtsWithPrice: 0",
                    "Hiện chưa có dữ liệu giá sân hợp lệ để xác định sân rẻ nhất. Bạn vui lòng thử lại sau."
            );
        }

        List<Court> cheapestCourts = activeCourts.stream()
                .sorted(Comparator
                        .comparing(Court::getPricePerHour)
                        .thenComparing(court -> court.getName() == null ? "" : court.getName()))
                .toList();

        Court cheapest = cheapestCourts.get(0);
        double cheapestPrice = cheapest.getPricePerHour();
        List<Court> samePriceCourts = cheapestCourts.stream()
                .filter(court -> Objects.equals(court.getPricePerHour(), cheapestPrice))
                .toList();

        String cheapestCourtNames = samePriceCourts.stream()
                .map(Court::getName)
                .filter(Objects::nonNull)
                .collect(Collectors.joining(", "));

        String cheapestCourtWithAddress = samePriceCourts.stream()
                .map(this::formatCourtWithAddress)
                .filter(text -> !text.isBlank())
                .collect(Collectors.joining("; "));

        String factual = "CheapestPriceVNDPerHour: " + String.format("%.0f", cheapestPrice) + "\n" +
                "CheapestCourts: " + cheapestCourtNames + "\n" +
                "CheapestCourtAddresses: " + (cheapestCourtWithAddress.isBlank() ? "(chưa có dữ liệu địa chỉ)" : cheapestCourtWithAddress);

        String deterministic = "Sân rẻ nhất hiện tại có giá " + String.format("%.0f", cheapestPrice) +
                " VND/giờ" +
                (cheapestCourtWithAddress.isBlank() ?
                        (cheapestCourtNames.isBlank() ? "." : " (" + cheapestCourtNames + ").") :
                        " - " + cheapestCourtWithAddress + ".") +
                " Bạn cho mình ngày và khung giờ để mình kiểm tra sân rẻ nhất còn trống realtime.";

        return new DataDrivenReply(factual, deterministic);
    }

    private DataDrivenReply buildCheapestBookingReply(String message) {
        LocalDate targetDate = parseDateFromMessage(message);
        List<TimeSlot> parsedSlots = parseTimeSlotsFromMessage(message);
        boolean userSpecifiedSlots = !parsedSlots.isEmpty();
        List<TimeSlot> requestedSlots = userSpecifiedSlots ? parsedSlots : defaultSlots();

        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse().stream()
                .filter(court -> court.getPricePerHour() != null)
                .toList();

        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                    "ActiveCourtsWithPrice: 0",
                    "Hiện không có sân hoạt động kèm dữ liệu giá để tìm sân rẻ nhất. Bạn vui lòng thử lại sau."
            );
        }

        List<SlotCheapestResult> slotResults = new ArrayList<>();

        for (TimeSlot slot : requestedSlots) {
            LocalDateTime start = LocalDateTime.of(targetDate, slot.start());
            LocalDateTime end = LocalDateTime.of(targetDate, slot.end());

            Set<Long> occupiedCourtIds = bookingRepository.findOverlappingBookingsInRange(start, end)
                    .stream()
                    .filter(booking -> booking.getCourt() != null && booking.getCourt().getId() != null)
                    .map(booking -> booking.getCourt().getId())
                    .collect(Collectors.toSet());

            List<Court> availableCourts = activeCourts.stream()
                    .filter(court -> !occupiedCourtIds.contains(court.getId()))
                    .sorted(Comparator
                            .comparing(Court::getPricePerHour, Comparator.nullsLast(Double::compareTo))
                            .thenComparing(court -> court.getName() == null ? "" : court.getName()))
                    .toList();

            Court cheapest = availableCourts.isEmpty() ? null : availableCourts.get(0);
            slotResults.add(new SlotCheapestResult(slot, cheapest, availableCourts.size(), activeCourts.size()));
        }

        String dateText = targetDate.format(DISPLAY_DATE);
        List<SlotCheapestResult> availableSlots = slotResults.stream()
                .filter(result -> result.cheapestCourt() != null)
                .toList();

        if (availableSlots.isEmpty()) {
            String factual = "TargetDate: " + dateText + "\nCheapestAvailability: no-slot-available";
            return new DataDrivenReply(
                    factual,
                    "Ngày " + dateText + " hiện chưa có sân trống trong các khung giờ bạn quan tâm. Bạn thử khung giờ khác nhé."
            );
        }

        boolean sameCheapestAcrossSlots = availableSlots.stream()
                .map(result -> result.cheapestCourt().getId())
                .distinct()
                .count() == 1;

        List<String> factLines = availableSlots.stream()
                .map(result -> {
                    Court cheapest = result.cheapestCourt();
                    String slotLabel = formatSlot(result.slot());
                    return "- Slot " + slotLabel + ": " + cheapest.getName() +
                            " (" + String.format("%.0f", cheapest.getPricePerHour()) + " VND/giờ), còn " +
                            result.availableCount() + "/" + result.totalCount() + " sân";
                })
                .toList();

        String factual = "TargetDate: " + dateText + "\nCheapestBySlot:\n" + String.join("\n", factLines);

        if (!userSpecifiedSlots && sameCheapestAcrossSlots) {
            Court cheapestAllDay = availableSlots.get(0).cheapestCourt();
            String deterministic = "Ngày " + dateText + ", sân rẻ nhất còn trống là " + cheapestAllDay.getName() +
                    " (" + String.format("%.0f", cheapestAllDay.getPricePerHour()) + " VND/giờ)" +
                    (isBlank(cheapestAllDay.getAddress()) ? ". " : ", địa chỉ: " + cheapestAllDay.getAddress() + ". ") +
                    "Sân này đang còn ở nhiều khung giờ trong ngày. Bạn muốn mình chốt khung giờ nào để đặt?";
            return new DataDrivenReply(factual, deterministic);
        }

        List<String> userLines = availableSlots.stream()
                .map(result -> {
                    Court cheapest = result.cheapestCourt();
                    return "Khung " + formatSlot(result.slot()) + ": " + formatCourtWithAddress(cheapest) +
                            " (" + String.format("%.0f", cheapest.getPricePerHour()) + " VND/giờ)";
                })
                .toList();

        String deterministic = "Sân rẻ nhất ngày " + dateText + " theo từng khung giờ: " +
                String.join("; ", userLines) + ". Bạn muốn đặt khung giờ nào?";

        return new DataDrivenReply(factual, deterministic);
    }

    private DataDrivenReply buildMostExpensivePriceReply(String message) {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse().stream()
                .filter(court -> court.getPricePerHour() != null)
                .sorted(Comparator
                        .comparing(Court::getPricePerHour, Comparator.nullsLast(Double::compareTo)).reversed()
                        .thenComparing(court -> court.getName() == null ? "" : court.getName()))
                .toList();

        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                    "ActiveCourtsWithPrice: 0",
                    "Hiện chưa có dữ liệu giá sân hợp lệ để xác định sân đắt nhất."
            );
        }

        Court mostExpensive = activeCourts.get(0);
        String factual = "MostExpensiveCourt: " + mostExpensive.getName() + "\n" +
                "PriceVNDPerHour: " + String.format("%.0f", mostExpensive.getPricePerHour()) + "\n" +
                "Address: " + (isBlank(mostExpensive.getAddress()) ? "(chưa có)" : mostExpensive.getAddress());

        String deterministic = "Sân đắt nhất hiện tại là " + formatCourtWithAddress(mostExpensive) +
                " với giá " + String.format("%.0f", mostExpensive.getPricePerHour()) + " VND/giờ.";

        return new DataDrivenReply(factual, deterministic);
    }

    private DataDrivenReply buildAvailabilityReply(String message, boolean bookingIntent) {
        LocalDate targetDate = parseDateFromMessage(message);
    List<TimeSlot> parsedSlots = parseTimeSlotsFromMessage(message);
    boolean userSpecifiedSlots = !parsedSlots.isEmpty();
    List<TimeSlot> requestedSlots = userSpecifiedSlots ? parsedSlots : defaultSlots();

        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        String hintedCourtName = extractCourtNameHint(activeCourts, message);
        if (hintedCourtName != null) {
            activeCourts = activeCourts.stream()
                    .filter(court -> court.getName() != null && court.getName().equalsIgnoreCase(hintedCourtName))
                    .toList();
        }

        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                    "ActiveCourtsCount: 0",
                    "Hiện không có sân hoạt động để kiểm tra lịch trống. Bạn vui lòng thử lại sau."
            );
        }

        List<String> factLines = new ArrayList<>();
        List<String> userLines = new ArrayList<>();
        List<SlotAvailabilitySummary> summaries = new ArrayList<>();

        for (TimeSlot slot : requestedSlots) {
            LocalDateTime start = LocalDateTime.of(targetDate, slot.start());
            LocalDateTime end = LocalDateTime.of(targetDate, slot.end());

            Set<Long> occupiedCourtIds = bookingRepository.findOverlappingBookingsInRange(start, end)
                    .stream()
                    .filter(booking -> booking.getCourt() != null && booking.getCourt().getId() != null)
                    .map(booking -> booking.getCourt().getId())
                    .collect(Collectors.toSet());

            List<Court> availableCourts = activeCourts.stream()
                    .filter(court -> !occupiedCourtIds.contains(court.getId()))
                    .toList();

            String slotLabel = slot.start().format(DISPLAY_TIME) + "-" + slot.end().format(DISPLAY_TIME);
            String availableNames = availableCourts.stream()
                    .map(Court::getName)
                    .limit(5)
                    .collect(Collectors.joining(", "));

                summaries.add(new SlotAvailabilitySummary(
                    slot,
                    availableCourts.size(),
                    activeCourts.size(),
                    availableNames
                ));

            factLines.add("- Slot " + slotLabel + ": " + availableCourts.size() + "/" + activeCourts.size() + " sân trống"
                    + (availableNames.isBlank() ? "" : " | Gợi ý: " + availableNames));

            if (availableCourts.isEmpty()) {
                userLines.add("Khung " + slotLabel + ": đã kín sân");
            } else {
                userLines.add("Khung " + slotLabel + ": còn " + availableCourts.size() + " sân trống"
                        + (availableNames.isBlank() ? "" : " (" + availableNames + ")"));
            }
        }

        String dateText = targetDate.format(DISPLAY_DATE);
        boolean canCondenseRepeated = !userSpecifiedSlots && areSlotSummariesUniform(summaries);

        String factual;
        String deterministic;

        if (canCondenseRepeated) {
            SlotAvailabilitySummary first = summaries.get(0);
            String firstSlot = formatSlot(summaries.get(0).slot());
            String lastSlot = formatSlot(summaries.get(summaries.size() - 1).slot());

            factual = "TargetDate: " + dateText + "\n" +
                "TotalActiveCourts: " + activeCourts.size() + "\n" +
                "UniformAvailability: true\n" +
                "AllDefaultSlots: " + firstSlot + " to " + lastSlot + "\n" +
                "AvailableCourtsPerSlot: " + first.availableCount() + "/" + first.totalCount() +
                (first.availableNames().isBlank() ? "" : " | Gợi ý: " + first.availableNames());

            String actionHint = bookingIntent
                ? " Nếu bạn muốn đặt sân ngay, mình có thể gợi ý khung giờ phù hợp nhất cho bạn."
                : " Bạn muốn mình lọc tiếp theo tên sân hoặc mặt sân không?";

            deterministic = "Ngày " + dateText + ", tất cả các khung giờ mặc định đều còn " +
                first.availableCount() + "/" + first.totalCount() + " sân trống" +
                (first.availableNames().isBlank() ? "" : " (" + first.availableNames() + ")") +
                "." + actionHint;
        } else {
            factual = "TargetDate: " + dateText + "\n" +
                "TotalActiveCourts: " + activeCourts.size() + "\n" +
                "AvailabilityBySlot:\n" + String.join("\n", factLines);

            String actionHint = bookingIntent
                ? " Nếu bạn chốt khung giờ, mình có thể hướng dẫn đặt sân ngay."
                : " Bạn muốn mình lọc tiếp theo tên sân hoặc mặt sân không?";

            deterministic = "Lịch trống ngày " + dateText + ": " + String.join("; ", userLines) + "." + actionHint;
        }

        return new DataDrivenReply(factual, deterministic);
    }

        private DataDrivenReply buildCourtAddressReply(String message) {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                "ActiveCourtsCount: 0",
                "Hiện chưa có sân đang hoạt động để cung cấp địa chỉ. Bạn vui lòng thử lại sau."
            );
        }

        String hintedCourtName = extractCourtNameHint(activeCourts, message);
        if (hintedCourtName != null) {
            Court matchedCourt = activeCourts.stream()
                .filter(court -> court.getName() != null && court.getName().equalsIgnoreCase(hintedCourtName))
                .findFirst()
                .orElse(null);

            if (matchedCourt != null) {
            String factual = "CourtName: " + matchedCourt.getName() + "\n" +
                "Address: " + (isBlank(matchedCourt.getAddress()) ? "(chưa có dữ liệu)" : matchedCourt.getAddress());
            String deterministic = isBlank(matchedCourt.getAddress())
                ? "Sân " + matchedCourt.getName() + " hiện chưa có địa chỉ trong hệ thống."
                : "Địa chỉ sân " + matchedCourt.getName() + ": " + matchedCourt.getAddress() + ".";
            return new DataDrivenReply(factual, deterministic);
            }
        }

        List<Court> courtsWithAddress = activeCourts.stream()
            .filter(court -> !isBlank(court.getAddress()))
            .sorted(Comparator
                .comparing(Court::getPricePerHour, Comparator.nullsLast(Double::compareTo))
                .thenComparing(court -> court.getName() == null ? "" : court.getName()))
            .toList();

        if (courtsWithAddress.isEmpty()) {
            return new DataDrivenReply(
                "AddressAvailableCourts: 0",
                "Hiện hệ thống chưa có địa chỉ chi tiết của các sân. Bạn có thể liên hệ quản trị viên để cập nhật thông tin này."
            );
        }

        List<String> addressLines = courtsWithAddress.stream()
            .limit(5)
            .map(court -> "- " + court.getName() + ": " + court.getAddress())
            .toList();

        String factual = "AddressAvailableCourts: " + courtsWithAddress.size() + "\n" +
            "CourtAddresses:\n" + String.join("\n", addressLines);

        String deterministic = "Đây là một số sân có địa chỉ trong hệ thống: " +
            courtsWithAddress.stream().limit(3).map(this::formatCourtWithAddress).collect(Collectors.joining("; ")) + ".";

        return new DataDrivenReply(factual, deterministic);
        }

        private DataDrivenReply buildSurfaceTypeReply() {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                "ActiveCourtsCount: 0",
                "Hiện chưa có sân đang hoạt động để liệt kê loại sân."
            );
        }

        List<String> surfaceTypes = activeCourts.stream()
            .map(Court::getSurfaceType)
            .filter(type -> !isBlank(type))
            .map(String::trim)
            .distinct()
            .sorted(String::compareToIgnoreCase)
            .toList();

        if (surfaceTypes.isEmpty()) {
            return new DataDrivenReply(
                "SurfaceTypes: none",
                "Hiện chưa có dữ liệu loại sân trong hệ thống."
            );
        }

        String factual = "SurfaceTypes: " + String.join(", ", surfaceTypes);
        String deterministic = "Các loại sân hiện có: " + String.join(", ", surfaceTypes) + ".";
        return new DataDrivenReply(factual, deterministic);
        }

        private DataDrivenReply buildCourtPriceListReply() {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse().stream()
            .sorted(Comparator
                .comparing(Court::getPricePerHour, Comparator.nullsLast(Double::compareTo))
                .thenComparing(court -> court.getName() == null ? "" : court.getName()))
            .toList();

        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                "ActiveCourtsCount: 0",
                "Hiện chưa có sân đang hoạt động để liệt kê giá."
            );
        }

        List<String> lines = activeCourts.stream()
            .map(court -> "- " + (isBlank(court.getName()) ? "(chưa đặt tên)" : court.getName()) + ": " +
                (court.getPricePerHour() == null ? "chưa cập nhật" : String.format("%.0f VND/giờ", court.getPricePerHour())))
            .toList();

        String factual = "CourtPriceList:\n" + String.join("\n", lines);
        String deterministic = "Giá các sân hiện có:\n" + String.join("\n", lines);
        return new DataDrivenReply(factual, deterministic);
        }

        private DataDrivenReply buildCompareAllCourtsReply() {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse().stream()
            .sorted(Comparator
                .comparing(Court::getPricePerHour, Comparator.nullsLast(Double::compareTo))
                .thenComparing(court -> court.getName() == null ? "" : court.getName()))
            .toList();

        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                "ActiveCourtsCount: 0",
                "Hiện chưa có sân đang hoạt động để so sánh."
            );
        }

        List<String> compareLines = activeCourts.stream()
            .map(court -> {
                String name = isBlank(court.getName()) ? "(chưa đặt tên)" : court.getName();
                String price = court.getPricePerHour() == null ? "chưa cập nhật" : String.format("%.0f VND/giờ", court.getPricePerHour());
                String surface = isBlank(court.getSurfaceType()) ? "chưa cập nhật" : court.getSurfaceType();
                String address = isBlank(court.getAddress()) ? "chưa cập nhật" : court.getAddress();
                return "- " + name + " | Giá: " + price + " | Mặt sân: " + surface + " | Địa chỉ: " + address;
            })
            .toList();

        String factual = "CompareAllCourts:\n" + String.join("\n", compareLines);
        String deterministic = "So sánh tất cả các sân hiện có:\n" + String.join("\n", compareLines);
        return new DataDrivenReply(factual, deterministic);
        }

        private DataDrivenReply buildCourtListReply(String message) {
        LocalDate targetDate = parseDateFromMessage(message);
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse().stream()
            .sorted(Comparator.comparing(court -> court.getName() == null ? "" : court.getName()))
            .toList();

        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                "ActiveCourtsCount: 0",
                "Hiện chưa có sân đang hoạt động trong hệ thống."
            );
        }

        List<String> names = activeCourts.stream()
            .map(court -> isBlank(court.getName()) ? "(chưa đặt tên)" : court.getName())
            .toList();

        List<TimeSlot> slots = parseTimeSlotsFromMessage(message);
        if (slots.isEmpty()) {
            String factual = "TargetDate: " + targetDate.format(DISPLAY_DATE) + "\n" +
                "ActiveCourtsCount: " + activeCourts.size() + "\n" +
                "ActiveCourtNames: " + String.join(", ", names);
            String deterministic = "Các sân hiện có: " + String.join(", ", names) + ".";
            return new DataDrivenReply(factual, deterministic);
        }

        TimeSlot slot = slots.get(0);
        LocalDateTime start = LocalDateTime.of(targetDate, slot.start());
        LocalDateTime end = LocalDateTime.of(targetDate, slot.end());

        Set<Long> occupiedCourtIds = bookingRepository.findOverlappingBookingsInRange(start, end)
            .stream()
            .filter(booking -> booking.getCourt() != null && booking.getCourt().getId() != null)
            .map(booking -> booking.getCourt().getId())
            .collect(Collectors.toSet());

        List<String> availableNames = activeCourts.stream()
            .filter(court -> !occupiedCourtIds.contains(court.getId()))
            .map(Court::getName)
            .filter(Objects::nonNull)
            .toList();

        String slotLabel = formatSlot(slot);
        String factual = "TargetDate: " + targetDate.format(DISPLAY_DATE) + "\n" +
            "TargetSlot: " + slotLabel + "\n" +
            "AvailableCourts: " + String.join(", ", availableNames);

        String deterministic = availableNames.isEmpty()
            ? "Khung " + slotLabel + " ngày " + targetDate.format(DISPLAY_DATE) + " hiện chưa có sân trống."
            : "Các sân trống khung " + slotLabel + " ngày " + targetDate.format(DISPLAY_DATE) + ": " +
            String.join(", ", availableNames) + ".";

        return new DataDrivenReply(factual, deterministic);
        }

        private DataDrivenReply buildCourtDetailReply(String message) {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        if (activeCourts.isEmpty()) {
            return new DataDrivenReply(
                "ActiveCourtsCount: 0",
                "Hiện chưa có sân đang hoạt động để tra cứu chi tiết."
            );
        }

        Court court = findCourtByHint(activeCourts, message);
        if (court == null) {
            return new DataDrivenReply(
                "CourtHint: none",
                "Mình chưa xác định được sân cụ thể. Bạn vui lòng cho tên sân (ví dụ: sân PTIT hoặc sân Bách Khoa)."
            );
        }

        String factual = "CourtName: " + court.getName() + "\n" +
            "PriceVNDPerHour: " + (court.getPricePerHour() == null ? "(chưa có)" : String.format("%.0f", court.getPricePerHour())) + "\n" +
            "SurfaceType: " + (isBlank(court.getSurfaceType()) ? "(chưa có)" : court.getSurfaceType()) + "\n" +
            "Address: " + (isBlank(court.getAddress()) ? "(chưa có)" : court.getAddress()) + "\n" +
            "Description: " + (isBlank(court.getDescription()) ? "(chưa có)" : court.getDescription()) + "\n" +
            "AverageRating: " + String.format(Locale.US, "%.1f", reviewRepository.findAverageRatingByCourtId(court.getId()) == null ? 0.0 : reviewRepository.findAverageRatingByCourtId(court.getId())) + "\n" +
            "ReviewCount: " + (reviewRepository.countReviewsByCourtId(court.getId()) == null ? 0 : reviewRepository.countReviewsByCourtId(court.getId()));

        Double avgRating = reviewRepository.findAverageRatingByCourtId(court.getId());
        Long reviewCount = reviewRepository.countReviewsByCourtId(court.getId());
        String deterministic = "Chi tiết " + court.getName() + ": " +
            "giá " + (court.getPricePerHour() == null ? "chưa cập nhật" : String.format("%.0f VND/giờ", court.getPricePerHour())) +
            ", mặt sân " + (isBlank(court.getSurfaceType()) ? "chưa cập nhật" : court.getSurfaceType()) +
            ", địa chỉ " + (isBlank(court.getAddress()) ? "chưa cập nhật" : court.getAddress()) +
            ". Đánh giá: " + String.format(Locale.US, "%.1f/5", avgRating == null ? 0.0 : avgRating) +
            " (" + (reviewCount == null ? 0 : reviewCount) + " lượt).";

        return new DataDrivenReply(factual, deterministic);
        }

        private DataDrivenReply buildCourtPriceByNameReply(String message) {
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
            Court court = findCourtByHint(activeCourts, message);
            if (court == null) {
            return new DataDrivenReply(
                "CourtHint: none",
                "Bạn muốn kiểm tra giá sân nào? Vui lòng cho mình tên sân cụ thể."
            );
        }

        String factual = "CourtName: " + court.getName() + "\n" +
            "PriceVNDPerHour: " + (court.getPricePerHour() == null ? "(chưa có)" : String.format("%.0f", court.getPricePerHour()));

        String deterministic = court.getPricePerHour() == null
            ? "Sân " + court.getName() + " hiện chưa có dữ liệu giá."
            : "Giá sân " + court.getName() + " là " + String.format("%.0f", court.getPricePerHour()) + " VND/giờ.";

        return new DataDrivenReply(factual, deterministic);
        }

    private boolean isCheapestRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return normalized.contains("re nhat")
            || normalized.contains("thap nhat")
            || normalized.contains("gia thap nhat")
                || normalized.contains("gia re")
                || normalized.contains("gia re")
                || normalized.contains("rẻ nhất ngày")
                || normalized.contains("re nhat ngay");
    }

    private boolean isMostExpensiveRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return normalized.contains("dat nhat")
                || normalized.contains("cao nhat")
                || normalized.contains("max gia")
                || normalized.contains("gia cao nhat");
    }

    private boolean isSurfaceTypeRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return normalized.contains("loai san")
                || normalized.contains("mat san")
                || normalized.contains("surface");
    }

    private boolean isCourtListRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return normalized.contains("tat ca san")
                || normalized.contains("tat ca san")
                || normalized.contains("nhung san hien co")
                || normalized.contains("liet ke ten")
                || normalized.contains("danh sach san")
                || normalized.contains("cac san hien co")
                || normalized.contains("hom nay co nhung san nao")
                || normalized.contains("cac san hien co hom nay")
                || normalized.contains("liet ke tat ca cac san")
                || normalized.contains("hôm nay có những sân nào")
                || normalized.contains("hom nay co nhung san nao");
    }

    private boolean isCourtDetailRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return normalized.contains("chi tiet")
                || normalized.contains("thong tin san")
                || normalized.contains("so sanh")
                || normalized.contains("khác sân")
                || normalized.contains("khac san");
    }

    private boolean isCompareAllCourtsRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return normalized.contains("so sanh")
                && (normalized.contains("tat ca") || normalized.contains("cac san") || normalized.contains("tat ca cac san"));
    }

    private boolean isPriceListRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return (normalized.contains("liet ke") || normalized.contains("danh sach"))
                && normalized.contains("gia");
    }

    private boolean isCourtPriceByNameRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        if (!normalized.contains("gia")) {
            return false;
        }

        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        return findCourtByHint(activeCourts, message) != null;
    }

    private boolean isCourtReferenceOnly(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        if (normalized.length() < 3) {
            return false;
        }
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        return findCourtByHint(activeCourts, message) != null;
    }

    private boolean isAddressRequest(String message) {
        if (message == null || message.isBlank()) {
            return false;
        }
        String normalized = normalizeForSearch(message);
        return normalized.contains("dia chi")
                || normalized.contains("dia chi")
                || normalized.contains("o dau")
                || normalized.contains("day la san nao")
            || normalized.contains("dia diem");
    }

            private boolean isReviewRequest(String message) {
            if (message == null || message.isBlank()) {
                return false;
            }
            String normalized = normalizeForSearch(message);
            return normalized.contains("review")
                || normalized.contains("danh gia")
                || normalized.contains("rating")
                || normalized.contains("bao nhieu sao")
                || normalized.contains("muc do hai long");
            }

            private DataDrivenReply buildReviewReply(String message) {
            List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
            if (activeCourts.isEmpty()) {
                return new DataDrivenReply(
                    "ActiveCourtsCount: 0",
                    "Hiện chưa có sân đang hoạt động để tra cứu đánh giá."
                );
            }

            Court hintedCourt = findCourtByHint(activeCourts, message);
            if (hintedCourt != null) {
                Double averageRating = reviewRepository.findAverageRatingByCourtId(hintedCourt.getId());
                Long reviewCount = reviewRepository.countReviewsByCourtId(hintedCourt.getId());
                List<String> latestComments = reviewRepository.findByCourtId(hintedCourt.getId()).stream()
                    .sorted(Comparator.comparing(Review::getCreatedAt, Comparator.nullsLast(LocalDateTime::compareTo)).reversed())
                    .limit(3)
                    .map(review -> {
                    String comment = isBlank(review.getComment()) ? "(không có bình luận)" : review.getComment();
                    if (comment.length() > 80) {
                        comment = comment.substring(0, 77) + "...";
                    }
                    return "- " + review.getRating() + "/5 | " + comment;
                    })
                    .toList();

                String factual = "CourtName: " + hintedCourt.getName() + "\n" +
                    "AverageRating: " + String.format(Locale.US, "%.1f", averageRating == null ? 0.0 : averageRating) + "\n" +
                    "ReviewCount: " + (reviewCount == null ? 0 : reviewCount) + "\n" +
                    "LatestReviews:\n" + (latestComments.isEmpty() ? "(không có)" : String.join("\n", latestComments));

                String deterministic = "Đánh giá sân " + hintedCourt.getName() + ": " +
                    String.format(Locale.US, "%.1f/5", averageRating == null ? 0.0 : averageRating) +
                    " (" + (reviewCount == null ? 0 : reviewCount) + " lượt)." +
                    (latestComments.isEmpty() ? "" : " Nhận xét gần đây: " + String.join(" ", latestComments));

                return new DataDrivenReply(factual, deterministic);
            }

            List<Court> rankedCourts = activeCourts.stream()
                .filter(court -> {
                    Long count = reviewRepository.countReviewsByCourtId(court.getId());
                    return count != null && count > 0;
                })
                .sorted(Comparator.comparing(
                    (Court court) -> reviewRepository.findAverageRatingByCourtId(court.getId()) == null ? 0.0 : reviewRepository.findAverageRatingByCourtId(court.getId())
                ).reversed())
                .limit(5)
                .toList();

            if (rankedCourts.isEmpty()) {
                return new DataDrivenReply(
                    "ReviewedCourts: 0",
                    "Hiện chưa có dữ liệu review sân để so sánh. Bạn có thể quay lại sau khi có thêm đánh giá mới."
                );
            }

            List<String> lines = rankedCourts.stream()
                .map(court -> {
                    Double avg = reviewRepository.findAverageRatingByCourtId(court.getId());
                    Long count = reviewRepository.countReviewsByCourtId(court.getId());
                    return "- " + court.getName() + ": " + String.format(Locale.US, "%.1f/5", avg == null ? 0.0 : avg) +
                        " (" + (count == null ? 0 : count) + " lượt)";
                })
                .toList();

            String factual = "TopReviewedCourts:\n" + String.join("\n", lines);
            String deterministic = "Các sân có đánh giá tốt hiện tại:\n" + String.join("\n", lines) +
                "\nBạn muốn mình phân tích sâu review của sân nào?";
            return new DataDrivenReply(factual, deterministic);
            }

    private String formatCourtWithAddress(Court court) {
        if (court == null) {
            return "";
        }
        String name = isBlank(court.getName()) ? "Sân chưa rõ tên" : court.getName();
        return isBlank(court.getAddress()) ? name : name + " - " + court.getAddress();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

        private boolean areSlotSummariesUniform(List<SlotAvailabilitySummary> summaries) {
        if (summaries.isEmpty()) {
            return false;
        }
        SlotAvailabilitySummary first = summaries.get(0);
        return summaries.stream().allMatch(summary ->
            summary.availableCount() == first.availableCount()
                && summary.totalCount() == first.totalCount()
                && Objects.equals(summary.availableNames(), first.availableNames()));
        }

        private String formatSlot(TimeSlot slot) {
        return slot.start().format(DISPLAY_TIME) + "-" + slot.end().format(DISPLAY_TIME);
        }

    private LocalDate parseDateFromMessage(String message) {
        if (message == null || message.isBlank()) {
            return LocalDate.now();
        }

        String normalized = message.toLowerCase();
        if (normalized.contains("hôm nay")) {
            return LocalDate.now();
        }
        if (normalized.contains("ngày mai") || normalized.contains("mai")) {
            return LocalDate.now().plusDays(1);
        }

        Matcher isoMatcher = ISO_DATE_PATTERN.matcher(normalized);
        if (isoMatcher.find()) {
            try {
                int year = Integer.parseInt(isoMatcher.group(1));
                int month = Integer.parseInt(isoMatcher.group(2));
                int day = Integer.parseInt(isoMatcher.group(3));
                return LocalDate.of(year, month, day);
            } catch (DateTimeParseException | NumberFormatException ignored) {
                return LocalDate.now();
            }
        }

        Matcher vnMatcher = VN_DATE_PATTERN.matcher(normalized);
        if (vnMatcher.find()) {
            try {
                int day = Integer.parseInt(vnMatcher.group(1));
                int month = Integer.parseInt(vnMatcher.group(2));
                int year = vnMatcher.group(3) != null
                        ? Integer.parseInt(vnMatcher.group(3))
                        : LocalDate.now().getYear();
                LocalDate parsed = LocalDate.of(year, month, day);
                if (vnMatcher.group(3) == null && parsed.isBefore(LocalDate.now())) {
                    return parsed.plusYears(1);
                }
                return parsed;
            } catch (DateTimeParseException | NumberFormatException ignored) {
                return LocalDate.now();
            }
        }

        return LocalDate.now();
    }

    private List<TimeSlot> parseTimeSlotsFromMessage(String message) {
        if (message == null || message.isBlank()) {
            return Collections.emptyList();
        }

        Matcher matcher = TIME_RANGE_PATTERN.matcher(message.toLowerCase());
        List<TimeSlot> slots = new ArrayList<>();

        while (matcher.find()) {
            int startHour = Integer.parseInt(matcher.group(1));
            int startMinute = matcher.group(2) != null ? Integer.parseInt(matcher.group(2)) : 0;
            int endHour = Integer.parseInt(matcher.group(3));
            int endMinute = matcher.group(4) != null ? Integer.parseInt(matcher.group(4)) : 0;

            LocalTime start = LocalTime.of(Math.min(startHour, 23), Math.min(startMinute, 59));
            LocalTime end = LocalTime.of(Math.min(endHour, 23), Math.min(endMinute, 59));

            if (end.isAfter(start)) {
                slots.add(new TimeSlot(start, end));
            }
        }

        return slots;
    }

    private List<TimeSlot> defaultSlots() {
        return List.of(
                new TimeSlot(LocalTime.of(9, 0), LocalTime.of(11, 0)),
                new TimeSlot(LocalTime.of(11, 0), LocalTime.of(13, 0)),
                new TimeSlot(LocalTime.of(13, 0), LocalTime.of(15, 0)),
                new TimeSlot(LocalTime.of(15, 0), LocalTime.of(17, 0)),
                new TimeSlot(LocalTime.of(17, 0), LocalTime.of(19, 0))
        );
    }

    private String extractCourtNameHint(List<Court> courts, String message) {
        if (message == null || message.isBlank()) {
            return null;
        }
        Court matchedCourt = findCourtByHint(courts, message);
        return matchedCourt == null ? null : matchedCourt.getName();
    }

    private Court findCourtByHint(List<Court> courts, String message) {
        if (message == null || message.isBlank() || courts == null || courts.isEmpty()) {
            return null;
        }

        String normalizedMessage = normalizeForSearch(message);

        for (Court court : courts) {
            if (court == null || isBlank(court.getName())) {
                continue;
            }
            String normalizedName = normalizeForSearch(court.getName());
            String compactName = normalizedName.replace("san ", "").trim();
            if ((!isBlank(normalizedName) && normalizedMessage.contains(normalizedName))
                    || (!isBlank(compactName) && normalizedMessage.contains(compactName))
                    || (!isBlank(compactName) && compactName.contains(normalizedMessage))) {
                return court;
            }
        }

        for (Court court : courts) {
            if (court == null || isBlank(court.getAddress())) {
                continue;
            }
            String normalizedAddress = normalizeForSearch(court.getAddress());
            if (!isBlank(normalizedAddress) && normalizedAddress.contains(normalizedMessage)) {
                return court;
            }
        }

        return null;
    }

    private String normalizeForSearch(String text) {
        if (text == null) {
            return "";
        }
        return Normalizer.normalize(text.toLowerCase(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .replace("đ", "d")
                .replaceAll("[^a-z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private record DataDrivenReply(String factualPayload, String deterministicReply) {
    }

    private record SlotAvailabilitySummary(TimeSlot slot, int availableCount, int totalCount, String availableNames) {
    }

    private record SlotCheapestResult(TimeSlot slot, Court cheapestCourt, int availableCount, int totalCount) {
    }

    private record TimeSlot(LocalTime start, LocalTime end) {
    }
}
