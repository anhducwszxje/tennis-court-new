package com.group5.TennisCourtManagementSystem.DTO.request;

import lombok.Data;

@Data
public class PayRemainingRequest {
    private Long amount;
    private String paymentMethod; // VNPAY hoặc OFFLINE
    private String description;
}
