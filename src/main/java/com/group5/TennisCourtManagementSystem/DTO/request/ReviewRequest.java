package com.group5.TennisCourtManagementSystem.DTO.request;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ReviewRequest {

    Long bookingId;

    @Min(value = 1, message = "Danh gia thap nhat la 1*")
    @Max(value = 5, message = "Danh gia cao nhat la 5*")
    int rating;

    String comment;
}
