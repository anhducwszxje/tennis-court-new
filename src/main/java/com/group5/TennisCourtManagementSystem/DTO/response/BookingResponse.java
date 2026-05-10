package com.group5.TennisCourtManagementSystem.DTO.response;

import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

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
    private PaymentStatus paymentStatus;
    private String displayStatus;
    private Boolean allowPayment;
    private Boolean checkinStatus;
    private Boolean checkoutStatus;
    private List<String> services;
    private Double servicesPrice;
    private BigDecimal lateCheckoutPenalty;
    private Integer lateCheckoutMinutes;
    private LocalDateTime actualCheckoutTime;
}

