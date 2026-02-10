package com.group5.TennisCourtManagementSystem.DTO.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AuthResponse {
    String accessToken;
    long accessTokenExp; // tính bằng giây

    String refreshToken;
    long refreshTokenExp;

    String email;
    String username;
    Long userId;
}
