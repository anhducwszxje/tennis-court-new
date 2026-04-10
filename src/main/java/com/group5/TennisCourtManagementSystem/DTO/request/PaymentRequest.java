package com.group5.TennisCourtManagementSystem.DTO.request;

import com.group5.TennisCourtManagementSystem.enums.PaymentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;

@Data
@Builder
@RequiredArgsConstructor
@AllArgsConstructor
public class PaymentRequest {
    private Long bookingId;
    private PaymentType paymentType; // DEPOSIT hoặc FULL_PAYMENT
}
