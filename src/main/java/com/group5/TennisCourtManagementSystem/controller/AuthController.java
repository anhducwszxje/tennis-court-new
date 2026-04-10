package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.LoginRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.RegisterRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.RegisterOtpRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.TokenRefreshRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.AuthResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.TokenValidationResponse;
import com.group5.TennisCourtManagementSystem.config.JwtUserDetails;
import com.group5.TennisCourtManagementSystem.config.JwtUtil;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.service.AuthService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AuthController {
    AuthService authService;
    JwtUtil jwtUtil;

    @PostMapping("/register/request-otp")
    public ApiResponse<Void> requestRegisterOtp(@RequestBody @Valid RegisterOtpRequest request) {
        authService.sendRegisterOtp(request);

        return ApiResponse.<Void>builder()
                .code(0)
                .message("Mã OTP đã được gửi đến email của bạn")
                .build();
    }

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@RequestBody @Valid RegisterRequest request) {
        AuthResponse result = authService.register(request);
        return ApiResponse.<AuthResponse>builder()
                .code(0)
                .message("Đăng ký thành công")
                .result(result)
                .build();
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@RequestBody @Valid LoginRequest request) {
        AuthResponse result = authService.login(request);
        return ApiResponse.<AuthResponse>builder()
                .code(0)
                .message("Đăng nhập thành công")
                .result(result)
                .build();
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refreshToken(@RequestBody TokenRefreshRequest request) {
        AuthResponse result = authService.refreshToken(request.getRefreshToken());
        return ApiResponse.<AuthResponse>builder()
                .code(0)
                .message("Refresh token thành công")
                .result(result)
                .build();
    }

    @PostMapping("/validate")
    public ApiResponse<TokenValidationResponse> validateToken(
            @RequestHeader("Authorization") String authorizationHeader) {

        // Nếu header không đúng định dạng => throw exception
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }

        String token = authorizationHeader.substring(7); // cắt phần tiền tố bearer thì lấy được token

        // validate token : Kiểm tra chữ ký + kiểm tra tính nguyên vẹn + kiểm tra exp
        if (!jwtUtil.validateToken(token)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }

        // Parse token 1 lần duy nhất, lấy toàn bộ thông tin
        JwtUserDetails userDetails = jwtUtil.extractUserDetails(token);

        if (userDetails == null) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }

        return ApiResponse.<TokenValidationResponse>builder()
                .code(0)
                .message("Token hợp lệ")
                .result(new TokenValidationResponse(
                        true,
                        "Token hợp lệ",
                        userDetails.getUserId(),
                        userDetails.getEmail(),
                        userDetails.getScope()))
                .build();
    }
}
