package com.group5.TennisCourtManagementSystem.entity;

import com.group5.TennisCourtManagementSystem.enums.DiscountType;
import com.group5.TennisCourtManagementSystem.enums.PromotionStatus;
import com.group5.TennisCourtManagementSystem.enums.PromotionType;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Entity
@Table(name = "promotions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Promotion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Column(nullable = false)
    String name;

    @Column(name = "promotion_code", unique = true)
    String promotionCode;

    @Column(name = "auto_apply")
    @Builder.Default
    Boolean autoApply = true;

    @Enumerated(EnumType.STRING)
    @Column(name = "discount_type", nullable = false)
    DiscountType discountType;

    @Column(name = "discount_value", nullable = false)
    Double discountValue;

    @Column(name = "min_booking_value")
    Double minBookingValue;

    @Enumerated(EnumType.STRING)
    @Column(name = "promotion_type", nullable = false)
    PromotionType promotionType;

    @Column(name = "start_date")
    LocalDate startDate;

    @Column(name = "end_date")
    LocalDate endDate;

    @Column(name = "time_start")
    LocalTime timeStart;

    @Column(name = "time_end")
    LocalTime timeEnd;

    @Column(name = "usage_limit_total")
    Integer usageLimitTotal;

    @Column(name = "usage_limit_per_user_total")
    Integer usageLimitPerUserTotal;

    @Column(name = "usage_limit_per_user_per_day")
    Integer usageLimitPerUserPerDay;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    PromotionStatus status = PromotionStatus.ACTIVE;

    @Column(name = "created_at", updatable = false)
    LocalDateTime createdAt;

    @Column(name = "updated_at")
    LocalDateTime updatedAt;

    @OneToMany(mappedBy = "promotion", fetch = FetchType.LAZY)
    List<PromotionUsage> promotionUsages;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
