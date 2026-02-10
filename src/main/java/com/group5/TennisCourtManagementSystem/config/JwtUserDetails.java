package com.group5.TennisCourtManagementSystem.config;

import lombok.Builder;
import lombok.Getter;

// Class chứa thông tin user được extract từ JWT token
// Được lưu vào SecurityContext sau khi parse token 1 lần duy nhất trong Filter
@Getter
@Builder
public class JwtUserDetails {
    private final Long userId;
    private final String username;
    private final String email;
    private final String scope;
    private final String tokenType;
}
