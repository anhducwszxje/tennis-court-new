package com.group5.TennisCourtManagementSystem.DTO.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CourtResponse {
    Long id;
    String name;
    String description;
    String address;
    Double pricePerHour;
    String surfaceType;
    String imageUrl;
    Boolean isActive;
}
