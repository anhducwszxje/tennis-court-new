package com.group5.TennisCourtManagementSystem.DTO.response;

import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class NotificationResponse {
    Long id;
    NotificationType type;
    String title;
    String content;
    Long relatedBookingId;
    boolean isRead;
    LocalDateTime createdAt;
}
