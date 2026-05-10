package com.group5.TennisCourtManagementSystem.DTO.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class PaymentDetailResponse {
    private Long bookingId;
    private String courtName;
    private String bookingTime;
    private LocalDateTime actualCheckoutTime;
    private Integer lateCheckoutMinutes;
    private Long lateCheckoutPenalty;
    private Long courtCost;
    private List<ServiceUsageDetail> serviceUsages;
    private Long totalServiceCost;
    private Long surcharges;
    private Long totalCost;
    private List<PaymentHistoryItem> paymentHistory;
    private Long amountPaid;
    private Long amountDue;

    @Data
    @Builder
    public static class ServiceUsageDetail {
        private String serviceName;
        private Integer quantity;
        private Long unitPrice;
        private Long lineTotal;
    }

    @Data
    @Builder
    public static class PaymentHistoryItem {
        private Long amount;
        private String type;
        private String paymentMethod;
        private LocalDateTime paidAt;
        private String status;
    }
}
