package com.group5.TennisCourtManagementSystem.DTO.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ReviewResponse {
    Long id;
    String username;
    Long bookingId;
    Long courtId;
    String courtName;
    int rating;
    String comment;
    LocalDateTime createdAt;
    List<String> imagePaths;
}
