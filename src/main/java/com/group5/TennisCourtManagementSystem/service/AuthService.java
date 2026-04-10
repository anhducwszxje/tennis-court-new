package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.IntrospectRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.LoginRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.RegisterRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.RegisterOtpRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.AuthResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.IntrospectResponse;

public interface AuthService {
    void sendRegisterOtp(RegisterOtpRequest request);

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse refreshToken(String refreshToken);

    IntrospectResponse introspect(IntrospectRequest request);
}
