package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.IntrospectRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.LoginRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.RegisterRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.AuthResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.IntrospectResponse;
import com.group5.TennisCourtManagementSystem.config.JwtUtil;
import com.group5.TennisCourtManagementSystem.entity.Role;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.RoleRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.AuthService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class AuthServiceImpl implements AuthService {

    UserRepository userRepository;
    RoleRepository roleRepository;
    PasswordEncoder passwordEncoder;
    JwtUtil jwtUtil;

    @Override
    public AuthResponse register(RegisterRequest request) {
        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phoneNumber(request.getPhone())
                .dob(request.getDob())
                .build();

        Set<Role> roles = new HashSet<>();
        Optional<Role> roleUser = roleRepository.findById("USER");
        roleUser.ifPresent(roles::add);
        user.setRoles(roles);

        try {
            user = userRepository.save(user);
        } catch (DataIntegrityViolationException e) {
            throw new AppException(ErrorCode.USER_EXISTED);
        }

        return buildAuthResponse(user);
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        String credential = request.getUsername();

        User user = userRepository.findByUsernameOrEmail(credential, credential)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }

        log.info("đăng nhập thành công: {}", user.getUsername());
        return buildAuthResponse(user); // Đăng nhập thành công thì build và trả về AuthResponse
    }

    @Override
    public AuthResponse refreshToken(String refreshToken) {
        log.info("Refresh token: {}", refreshToken);
        // Validate token
        if (!jwtUtil.validateToken(refreshToken)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        // Check đây có phải RefreshToken ko
        if (!jwtUtil.isRefreshToken(refreshToken)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }

        String username = jwtUtil.extractUsername(refreshToken);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        log.info("Refresh Token thành công cho {}", username);
        return buildAuthResponse(user); // tạo access và refresh token mới
    }

    @Override
    public IntrospectResponse introspect(IntrospectRequest request) {
        String token = request.getToken();
        boolean isValid = jwtUtil.validateToken(token);

        return IntrospectResponse.builder()
                .isValid(isValid)
                .build();
    }

    private AuthResponse buildAuthResponse(User user) {
        return AuthResponse.builder()
                .accessToken(jwtUtil.generateAccessToken(user))
                .accessTokenExp(jwtUtil.getAccessTokenDuration())
                .refreshToken(jwtUtil.generateRefreshToken(user))
                .refreshTokenExp(jwtUtil.getRefreshTokenDuration())
                .username(user.getUsername())
                .email(user.getEmail())
                .userId(user.getUserID())
                .build();
    }
}
