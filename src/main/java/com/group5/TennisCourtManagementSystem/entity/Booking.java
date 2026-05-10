package com.group5.TennisCourtManagementSystem.entity;


import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;

@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "court_id", nullable = false)
    private Court court;

    @ManyToOne
    @JoinColumn(name = "promotion_id")
    private Promotion promotion;

    @Column(name = "promotion_discount")
    private Double promotionDiscount;

    private LocalDateTime startTime;
    private LocalDateTime endTime;

    private Double totalPrice;

    @Enumerated(EnumType.STRING)
    private BookingStatus status;

    @Builder.Default
    private Boolean checkinStatus = Boolean.FALSE;

    @Builder.Default
    private Boolean checkoutStatus = Boolean.FALSE;

    private String note;

    @Column(name = "late_checkout_penalty", precision = 19, scale = 2)
    @Builder.Default
    private BigDecimal lateCheckoutPenalty = BigDecimal.ZERO;

    @Column(name = "late_checkout_minutes")
    @Builder.Default
    private Integer lateCheckoutMinutes = 0;

    @Column(name = "actual_checkout_time")
    private LocalDateTime actualCheckoutTime;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "booking_extra_services",
        joinColumns = @JoinColumn(name = "booking_id"),
        inverseJoinColumns = @JoinColumn(name = "extra_service_id")
    )
    @Builder.Default
    private List<ExtraService> services = new ArrayList<>();

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}