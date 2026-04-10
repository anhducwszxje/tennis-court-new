package com.group5.TennisCourtManagementSystem.DTO.response;

import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentType;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class PaymentResponse {
    private Long id;
    private Long bookingId;
    private String courtName;
    private String userName;
    private Double totalBookingPrice;
    private Double amount;
    private PaymentType paymentType;
    private PaymentStatus status;
    private String transactionId;
    private String method;
    private String paymentUrl;
    private LocalDateTime paidAt;
    private LocalDateTime createdAt;
}
