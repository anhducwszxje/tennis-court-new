package com.group5.TennisCourtManagementSystem.DTO.request;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.group5.TennisCourtManagementSystem.enums.DiscountType;
import com.group5.TennisCourtManagementSystem.enums.PromotionStatus;
import com.group5.TennisCourtManagementSystem.enums.PromotionType;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PromotionRequest {
    String name;
    String promotionCode;
    @Builder.Default
    Boolean autoApply = true;
    @NotNull
    DiscountType discountType;
    @NotNull
    Double discountValue;
    Double minBookingValue;
    @NotNull
    PromotionType promotionType;
    LocalDate startDate;
    LocalDate endDate;
    LocalTime timeStart;
    LocalTime timeEnd;
    Integer usageLimitTotal;
    Integer usageLimitPerUserTotal;
    Integer usageLimitPerUserPerDay;
    PromotionStatus status;
}
