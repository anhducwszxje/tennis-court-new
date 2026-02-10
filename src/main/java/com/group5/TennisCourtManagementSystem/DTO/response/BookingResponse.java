package com.group5.TennisCourtManagementSystem.DTO.response;


import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class BookingResponse {
    private Long id;
    private String courtName;
    private String userName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Double totalPrice;
    private BookingStatus status;
    private String note;
}
