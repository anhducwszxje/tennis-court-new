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
            String reason = getIneligibleReason(promotion, booking);
            if (reason != null) {
                throw new IllegalArgumentException(reason);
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

        if (promotion.getTimeStart() != null || promotion.getTimeEnd() != null) {
            java.time.LocalTime bookingStart = booking.getStartTime().toLocalTime();
            java.time.LocalTime bookingEnd = booking.getEndTime().toLocalTime();
            java.time.LocalTime promoStart = promotion.getTimeStart();
            java.time.LocalTime promoEnd = promotion.getTimeEnd();

            if (promoStart != null && promoEnd != null) {
                boolean isOvernightRange = promoEnd.isBefore(promoStart) || promoEnd.equals(java.time.LocalTime.MIDNIGHT);

                if (isOvernightRange) {
                    boolean startOk = !bookingStart.isBefore(promoStart) || bookingStart.isBefore(promoEnd);
                    if (!startOk) return false;
                } else {
                    if (bookingStart.isBefore(promoStart)) return false;
                    if (bookingEnd.isAfter(promoEnd)) return false;
                }
            } else {
                if (promoStart != null && bookingStart.isBefore(promoStart)) return false;
                if (promoEnd != null && !promoEnd.equals(java.time.LocalTime.MIDNIGHT) && bookingEnd.isAfter(promoEnd)) return false;
            }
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

            // Check tổng số lần sử dụng toàn hệ thống
            if (promotion.getUsageLimitTotal() != null) {
                long used = promotionUsageRepository.countByPromotionId(promotion.getId());
                if (used >= promotion.getUsageLimitTotal())
                    return false;
            }

            // Check giới hạn mỗi user (tổng cộng cho cả đợt)
            if (promotion.getUsageLimitPerUserTotal() != null) {
                long usedByThisUser = promotionUsageRepository.countByPromotionIdAndUserUserID(
                        promotion.getId(), booking.getUser().getUserID());
                if (usedByThisUser >= promotion.getUsageLimitPerUserTotal())
                    return false;
            }

            // Mặc định: 1 user chỉ dùng 1 mã FREE trong đợt LIMITED (nếu ko set limit)
            if (promotion.getUsageLimitPerUserTotal() == null) {
                boolean usedByUser = promotionUsageRepository.existsByPromotionIdAndUserUserID(
                        promotion.getId(), booking.getUser().getUserID());
                if (usedByUser)
                    return false;
            }
        }

        if (promotion.getPromotionType() == PromotionType.UNLIMITED) {
            if (promotion.getStartDate() != null && createdDate.isBefore(promotion.getStartDate()))
                return false;
            if (promotion.getEndDate() != null && createdDate.isAfter(promotion.getEndDate()))
                return false;

            // Check giới hạn mỗi user TỪNG ngày
            if (promotion.getUsageLimitPerUserPerDay() != null) {
                long usedToday = promotionUsageRepository.countByPromotionIdAndUserUserIDAndUsedDate(
                        promotion.getId(), booking.getUser().getUserID(), createdDate);
                if (usedToday >= promotion.getUsageLimitPerUserPerDay())
                    return false;
            } else {
                // Mặc định: 1 user giới hạn 1 lần / ngày
                boolean usedToday = promotionUsageRepository.existsByPromotionIdAndUserUserIDAndUsedDate(
                        promotion.getId(), booking.getUser().getUserID(), createdDate);
                if (usedToday)
                    return false;
            }

            // Check giới hạn mỗi user tổng cộng (nếu có)
            if (promotion.getUsageLimitPerUserTotal() != null) {
                long totalUsedByUser = promotionUsageRepository.countByPromotionIdAndUserUserID(
                        promotion.getId(), booking.getUser().getUserID());
                if (totalUsedByUser >= promotion.getUsageLimitPerUserTotal())
                    return false;
            }
        }

        return true;
    }

    /**
     * Trả về lý do không hợp lệ (tiếng Việt) hoặc null nếu hợp lệ.
     * Dùng khi user chọn mã rõ ràng → cần báo lỗi cụ thể.
     */
    private String getIneligibleReason(Promotion promotion, Booking booking) {
        if (promotion.getStatus() != PromotionStatus.ACTIVE)
            return "Mã khuyến mãi đã ngừng hoạt động.";
        if (promotion.getPromotionType() == null)
            return "Mã khuyến mãi không hợp lệ.";

        if (promotion.getMinBookingValue() != null && booking.getTotalPrice() < promotion.getMinBookingValue()) {
            return String.format("Đơn tối thiểu %,.0fđ mới áp dụng được mã này (đơn hiện tại: %,.0fđ).",
                    promotion.getMinBookingValue(), booking.getTotalPrice());
        }

        // Check khung giờ
        if (promotion.getTimeStart() != null || promotion.getTimeEnd() != null) {
            java.time.LocalTime bookingStart = booking.getStartTime().toLocalTime();
            java.time.LocalTime promoStart = promotion.getTimeStart();
            java.time.LocalTime promoEnd = promotion.getTimeEnd();

            if (promoStart != null && promoEnd != null) {
                boolean isOvernightRange = promoEnd.isBefore(promoStart) || promoEnd.equals(java.time.LocalTime.MIDNIGHT);
                if (isOvernightRange) {
                    boolean startOk = !bookingStart.isBefore(promoStart) || bookingStart.isBefore(promoEnd);
                    if (!startOk)
                        return String.format("Mã này chỉ áp dụng trong khung giờ %s - %s. Giờ đặt sân của bạn (%s) nằm ngoài khung giờ.",
                                promoStart, promoEnd, bookingStart);
                } else {
                    java.time.LocalTime bookingEnd = booking.getEndTime().toLocalTime();
                    if (bookingStart.isBefore(promoStart) || bookingEnd.isAfter(promoEnd))
                        return String.format("Mã này chỉ áp dụng trong khung giờ %s - %s. Giờ đặt sân của bạn (%s-%s) nằm ngoài khung giờ.",
                                promoStart, promoEnd, bookingStart, bookingEnd);
                }
            } else {
                if (promoStart != null && bookingStart.isBefore(promoStart))
                    return String.format("Mã này chỉ áp dụng từ %s trở đi.", promoStart);
            }
        }

        LocalDate createdDate = booking.getCreatedAt() != null
                ? booking.getCreatedAt().toLocalDate()
                : LocalDate.now();

        if (promotion.getPromotionType() == PromotionType.LIMITED) {
            if (promotion.getStartDate() == null || promotion.getEndDate() == null)
                return "Mã khuyến mãi chưa được cấu hình ngày áp dụng.";
            if (createdDate.isBefore(promotion.getStartDate()))
                return String.format("Mã khuyến mãi chưa bắt đầu (có hiệu lực từ %s).", promotion.getStartDate());
            if (createdDate.isAfter(promotion.getEndDate()))
                return String.format("Mã khuyến mãi đã hết hạn (hết hạn ngày %s).", promotion.getEndDate());

            if (promotion.getUsageLimitTotal() != null) {
                long used = promotionUsageRepository.countByPromotionId(promotion.getId());
                if (used >= promotion.getUsageLimitTotal())
                    return "Mã khuyến mãi đã hết lượt sử dụng trên toàn hệ thống.";
            }
            if (promotion.getUsageLimitPerUserTotal() != null) {
                long usedByThisUser = promotionUsageRepository.countByPromotionIdAndUserUserID(
                        promotion.getId(), booking.getUser().getUserID());
                if (usedByThisUser >= promotion.getUsageLimitPerUserTotal())
                    return String.format("Bạn đã dùng mã này %d/%d lần cho phép.", usedByThisUser, promotion.getUsageLimitPerUserTotal());
            }
            if (promotion.getUsageLimitPerUserTotal() == null) {
                boolean usedByUser = promotionUsageRepository.existsByPromotionIdAndUserUserID(
                        promotion.getId(), booking.getUser().getUserID());
                if (usedByUser)
                    return "Bạn đã sử dụng mã khuyến mãi này rồi (mỗi người chỉ dùng 1 lần).";
            }
        }

        if (promotion.getPromotionType() == PromotionType.UNLIMITED) {
            if (promotion.getStartDate() != null && createdDate.isBefore(promotion.getStartDate()))
                return String.format("Mã khuyến mãi chưa bắt đầu (có hiệu lực từ %s).", promotion.getStartDate());
            if (promotion.getEndDate() != null && createdDate.isAfter(promotion.getEndDate()))
                return String.format("Mã khuyến mãi đã hết hạn (hết hạn ngày %s).", promotion.getEndDate());

            if (promotion.getUsageLimitPerUserPerDay() != null) {
                long usedToday = promotionUsageRepository.countByPromotionIdAndUserUserIDAndUsedDate(
                        promotion.getId(), booking.getUser().getUserID(), createdDate);
                if (usedToday >= promotion.getUsageLimitPerUserPerDay())
                    return String.format("Bạn đã dùng mã này %d/%d lần trong hôm nay.", usedToday, promotion.getUsageLimitPerUserPerDay());
            } else {
                boolean usedToday = promotionUsageRepository.existsByPromotionIdAndUserUserIDAndUsedDate(
                        promotion.getId(), booking.getUser().getUserID(), createdDate);
                if (usedToday)
                    return "Bạn đã sử dụng mã này hôm nay rồi (mỗi ngày chỉ dùng 1 lần).";
            }
            if (promotion.getUsageLimitPerUserTotal() != null) {
                long totalUsedByUser = promotionUsageRepository.countByPromotionIdAndUserUserID(
                        promotion.getId(), booking.getUser().getUserID());
                if (totalUsedByUser >= promotion.getUsageLimitPerUserTotal())
                    return String.format("Bạn đã hết lượt sử dụng mã này (%d/%d lần).", totalUsedByUser, promotion.getUsageLimitPerUserTotal());
            }
        }

        return null; // Hợp lệ
    }
}
