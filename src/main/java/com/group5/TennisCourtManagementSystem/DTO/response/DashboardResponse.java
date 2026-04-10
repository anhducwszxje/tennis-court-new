package com.group5.TennisCourtManagementSystem.DTO.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class DashboardResponse {
    Double totalRevenue;

    Long totalBookingToday;

    Double completionRate;

    Long totalUsers;
}
