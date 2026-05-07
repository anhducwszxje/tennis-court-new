package com.group5.TennisCourtManagementSystem.DTO.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class PendingPaymentListResponse {
    private Integer pendingCount;
    private Long pendingAmount;
    private Long totalPaidAmount;
    private Integer paidCount;
    private List<PendingPaymentItem> bookings;
    private List<PendingPaymentItem> paidBookings;

    @Data
    @Builder
    public static class PendingPaymentItem {
        private Long bookingId;
        private String courtName;
        private String bookingTime;
        private Long totalCost;
        private Long amountPaid;
        private Long amountDue;
        private Long courtCost;
        private Long serviceCost;
        private Long surcharges;
        private String status;
    }
}
