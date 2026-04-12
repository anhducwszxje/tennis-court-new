package com.group5.TennisCourtManagementSystem.DTO.request;

import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class NotificationRequest {

    @NotNull(message = "User ID is required")
    Long userId;

    @NotNull(message = "Notification type is required")
    NotificationType type;

    @NotBlank(message = "Title must not be blank")
    String title;

    @NotBlank(message = "Content must not be blank")
    String content;

    Long relatedBookingId;
}
