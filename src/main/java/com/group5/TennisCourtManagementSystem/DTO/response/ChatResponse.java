package com.group5.TennisCourtManagementSystem.DTO.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ChatResponse {
    String reply;
    String sessionId;
    String intent;
    LocalDateTime timestamp;
}
