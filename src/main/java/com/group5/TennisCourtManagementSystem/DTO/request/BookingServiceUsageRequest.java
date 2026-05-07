package com.group5.TennisCourtManagementSystem.DTO.request;

import lombok.Data;

@Data
public class BookingServiceUsageRequest {
    private Long extraServiceId;
    private Double unitPrice;
    private Integer quantity;
    private String note;
}
