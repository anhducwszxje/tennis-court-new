package com.group5.TennisCourtManagementSystem.DTO.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class BookingServiceUsageResponse {
    private Long id;
    private Long extraServiceId;
    private String serviceName;
    private Double unitPrice;
    private Integer quantity;
    private Double lineTotal;
    private String note;
    private String recordedBy;
    private LocalDateTime recordedAt;
}
