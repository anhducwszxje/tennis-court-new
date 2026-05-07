package com.group5.TennisCourtManagementSystem.DTO.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@RequiredArgsConstructor
@AllArgsConstructor
public class BookingRequest {
    private Long userId;
    private Long courtId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String note;
    private String promotionCode; // Mã khuyến mãi (tùy chọn)
    private Boolean checkinStatus;
    private Boolean checkoutStatus;
}
