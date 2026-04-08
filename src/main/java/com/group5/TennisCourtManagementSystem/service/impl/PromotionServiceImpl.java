package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.mapper.PromotionMapper;
import com.group5.TennisCourtManagementSystem.DTO.request.PromotionRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.PromotionResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Promotion;
import com.group5.TennisCourtManagementSystem.entity.PromotionUsage;
import com.group5.TennisCourtManagementSystem.enums.DiscountType;
import com.group5.TennisCourtManagementSystem.enums.PromotionStatus;
import com.group5.TennisCourtManagementSystem.enums.PromotionType;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.PromotionRepository;
import com.group5.TennisCourtManagementSystem.repository.PromotionUsageRepository;
import com.group5.TennisCourtManagementSystem.service.PromotionService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PromotionServiceImpl implements PromotionService {

    PromotionRepository promotionRepository;
    PromotionUsageRepository promotionUsageRepository;
    BookingRepository bookingRepository;
    PromotionMapper promotionMapper;

    @Override
    public PromotionResponse createPromotion(PromotionRequest request) {
        Promotion promotion = promotionMapper.toPromotion(request);
        if (promotion.getAutoApply() == null) {
            promotion.setAutoApply(true);
        }
        promotion.setStatus(request.getStatus() == null ? PromotionStatus.ACTIVE : request.getStatus());
        return promotionMapper.toResponse(promotionRepository.save(promotion));
    }

    @Override
    public PromotionResponse updatePromotion(Long id, PromotionRequest request) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));
        promotionMapper.updatePromotion(request, promotion);
        return promotionMapper.toResponse(promotionRepository.save(promotion));
    }

    @Override
    public PromotionResponse getPromotionById(Long id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));
        return promotionMapper.toResponse(promotion);
    }

    @Override
    public void deletePromotion(Long id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));
        promotion.setStatus(PromotionStatus.INACTIVE);
        promotionRepository.save(promotion);
    }

    @Override
    public List<PromotionResponse> getAllPromotions() {
        return promotionRepository.findAll().stream().map(promotionMapper::toResponse).toList();
    }

    @Override
    public List<PromotionResponse> getPromotionActive() {
        LocalDate today = LocalDate.now();
        return promotionRepository.findByStatus(PromotionStatus.ACTIVE)
                .stream()
                .filter(p -> p.getStartDate() == null || !today.isBefore(p.getStartDate()))
                .filter(p -> p.getEndDate() == null || !today.isAfter(p.getEndDate()))
                .map(promotionMapper::toResponse)
                .toList();
    }

    @Override
    public PromotionResponse getBestPromotion(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        List<Promotion> eligible = promotionRepository.findByStatus(PromotionStatus.ACTIVE)
                .stream()
                .filter(p -> Boolean.TRUE.equals(p.getAutoApply()))
                .filter(p -> isEligible(p, booking))
                .toList();

        if (eligible.isEmpty())
            return null;

        Promotion best = eligible.stream()
                .max(Comparator
                        .comparing(Promotion::getDiscountValue)
                        .thenComparing(p -> p.getPromotionType() == PromotionType.LIMITED)
                        .thenComparing(p -> p.getEndDate() == null ? LocalDate.MAX : p.getEndDate(),
                                Comparator.naturalOrder())
                        .thenComparing(Promotion::getId))
                .orElse(null);

        return best == null ? null : promotionMapper.toResponse(best);
    }

    @Override
    @Transactional(noRollbackFor = AppException.class)
    public PromotionResponse applyPromotionToBooking(Long bookingId, String promotionCode) {
        if (bookingId == null) {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }
        if (promotionUsageRepository.existsByBookingId(bookingId)) {
            Booking existing = bookingRepository.findById(bookingId)
                    .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));
            return existing.getPromotion() == null ? null : promotionMapper.toResponse(existing.getPromotion());
        }

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        Promotion promotion;
        if (promotionCode != null && !promotionCode.isBlank()) {
            promotion = promotionRepository.findByPromotionCode(promotionCode)
                    .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_CODE_INVALID));
            if (!isEligible(promotion, booking)) {
                throw new AppException(ErrorCode.PROMOTION_NOT_ELIGIBLE);
            }
        } else {
            PromotionResponse best = getBestPromotion(bookingId);
            if (best == null)
                return null;
            promotion = promotionRepository.findById(best.getId()).orElseThrow();
        }

        double discount;
        if (promotion.getDiscountType() == DiscountType.PERCENTAGE) {
            discount = booking.getTotalPrice() * promotion.getDiscountValue() / 100.0;
        } else {
            discount = promotion.getDiscountValue();
        }
        discount = Math.min(discount, booking.getTotalPrice());

        booking.setPromotion(promotion);
        booking.setPromotionDiscount(discount);
        booking.setTotalPrice(booking.getTotalPrice() - discount);
        bookingRepository.save(booking);

        // ngày áp dụng mã = ngày tạo bookibg
        LocalDate bookingCreatedDate = booking.getCreatedAt() != null
                ? booking.getCreatedAt().toLocalDate()
                : LocalDate.now();

        promotionUsageRepository.save(PromotionUsage.builder()
                .promotion(promotion)
                .user(booking.getUser())
                .booking(booking)
                .usedAt(java.time.LocalDateTime.now())
                .usedDate(bookingCreatedDate)
                .build());

        return promotionMapper.toResponse(promotion);
    }

    private boolean isEligible(Promotion promotion, Booking booking) {
        if (promotion.getStatus() != PromotionStatus.ACTIVE)
            return false;
        if (promotion.getPromotionType() == null)
            return false;

        if (promotion.getMinBookingValue() != null && booking.getTotalPrice() < promotion.getMinBookingValue()) {
            return false;
        }

        if (promotion.getTimeStart() != null
                && booking.getStartTime().toLocalTime().isBefore(promotion.getTimeStart())) {
            return false;
        }
        if (promotion.getTimeEnd() != null && booking.getEndTime().toLocalTime().isAfter(promotion.getTimeEnd())) {
            return false;
        }

        // Ngày tạo booking
        LocalDate createdDate = booking.getCreatedAt() != null
                ? booking.getCreatedAt().toLocalDate()
                : LocalDate.now();

        if (promotion.getPromotionType() == PromotionType.LIMITED) {
            if (promotion.getStartDate() == null || promotion.getEndDate() == null)
                return false;
            if (createdDate.isBefore(promotion.getStartDate()) || createdDate.isAfter(promotion.getEndDate()))
                return false;

            if (promotion.getUsageLimitTotal() != null) {
                long used = promotionUsageRepository.countByPromotionId(promotion.getId());
                if (used >= promotion.getUsageLimitTotal())
                    return false;
            }

            // theo đợt: 1 user chỉ dùng đc 1 mã 1 đợt
            boolean usedByUser = promotionUsageRepository.existsByPromotionIdAndUserUserID(
                    promotion.getId(), booking.getUser().getUserID());
            if (usedByUser)
                return false;
        }

        if (promotion.getPromotionType() == PromotionType.UNLIMITED) {
            if (promotion.getStartDate() != null && createdDate.isBefore(promotion.getStartDate()))
                return false;
            if (promotion.getEndDate() != null && createdDate.isAfter(promotion.getEndDate()))
                return false;

            // vô thời hạn: 1 user giới hạn 1 lần / ngày (reset ngày mới)
            boolean usedToday = promotionUsageRepository.existsByPromotionIdAndUserUserIDAndUsedDate(
                    promotion.getId(), booking.getUser().getUserID(), createdDate);
            if (usedToday)
                return false;
        }

        return true;
    }
}
