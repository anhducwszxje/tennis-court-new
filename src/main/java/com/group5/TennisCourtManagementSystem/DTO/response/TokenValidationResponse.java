package com.group5.TennisCourtManagementSystem.DTO.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TokenValidationResponse {
    boolean valid;
    String message;
    Long userId;
    String email;
    String role;

    public TokenValidationResponse(boolean valid, String message) {
        this.valid = valid;
        this.message = message;
    }

    public TokenValidationResponse(boolean valid, String message, Long userId, String email, String role) {
        this.valid = valid;
        this.message = message;
        this.userId = userId;
        this.email = email;
        this.role = role;
    }
}
