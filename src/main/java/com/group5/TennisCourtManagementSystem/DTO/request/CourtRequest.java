package com.group5.TennisCourtManagementSystem.DTO.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CourtRequest {
    
    @NotBlank(message = "Court name is required")
    String name;
    
    String description;
    
    String address;
    
    @NotNull(message = "Price per hour is required")
    @Positive(message = "Price must be positive")
    Double pricePerHour;
    
    String surfaceType;
    
    Boolean isActive;
}
