package com.group5.TennisCourtManagementSystem.DTO.response;

import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.enums.DiscountType;
import com.group5.TennisCourtManagementSystem.enums.PromotionStatus;
import com.group5.TennisCourtManagementSystem.enums.PromotionType;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PromotionResponse {
    Long id;
    String name;
    String promotionCode;
    Boolean autoApply;
    DiscountType discountType;
    Double discountValue;
    Double minBookingValue;
    PromotionType promotionType;
    LocalDate startDate;
    LocalDate endDate;
    LocalTime timeStart;
    LocalTime timeEnd;
    Integer usageLimitTotal;
    Integer usageLimitPerUserTotal;
    Integer usageLimitPerUserPerDay;
    PromotionStatus status = PromotionStatus.ACTIVE;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
