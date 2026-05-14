package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.*;
import com.group5.TennisCourtManagementSystem.DTO.response.AuthResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.IntrospectResponse;
import com.group5.TennisCourtManagementSystem.config.JwtUtil;
import com.group5.TennisCourtManagementSystem.entity.PasswordResetToken;
import com.group5.TennisCourtManagementSystem.entity.Role;
import com.group5.TennisCourtManagementSystem.entity.RegisterOtpVerification;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.PasswordResetTokenRepository;
import com.group5.TennisCourtManagementSystem.repository.RoleRepository;
import com.group5.TennisCourtManagementSystem.repository.RegisterOtpVerificationRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.AuthService;
import com.group5.TennisCourtManagementSystem.service.EmailProducer;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import lombok.experimental.NonFinal;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.time.Duration;
import java.time.LocalDateTime;
import java.security.SecureRandom;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class AuthServiceImpl implements AuthService {
    private static final SecureRandom OTP_RANDOM = new SecureRandom();
    private static final int OTP_LENGTH = 6;
    private static final String DEFAULT_USER_ROLE = "USER";

    UserRepository userRepository;
    RoleRepository roleRepository;
    RegisterOtpVerificationRepository registerOtpVerificationRepository;
    PasswordResetTokenRepository passwordResetTokenRepository;
    PasswordEncoder passwordEncoder;
    JwtUtil jwtUtil;
    EmailProducer emailProducer;

    @Value("${app.forgot-password-otp.expiration-minutes:10}")
    @NonFinal
    int forgotPasswordOtpExpirationMinutes;

    @Value("${app.forgot-password-otp.resend-cooldown-seconds:60}")
    @NonFinal
    int forgotPasswordOtpResendCooldownSeconds;

    @Value("${app.forgot-password-otp.max-verify-attempts:5}")
    @NonFinal
    int forgotPasswordOtpMaxVerifyAttempts;

    @Value("${app.register-otp.expiration-minutes:10}")
    @NonFinal
    int otpExpirationMinutes;

    @Value("${app.register-otp.resend-cooldown-seconds:60}")
    @NonFinal
    int otpResendCooldownSeconds;

    @Value("${app.register-otp.max-verify-attempts:5}")
    @NonFinal
    int otpMaxVerifyAttempts;

    @Override
    @Transactional
    public void sendRegisterOtp(RegisterOtpRequest request) {
        String username = request.getUsername().trim();
        String email = normalizeEmail(request.getEmail());

        if (userRepository.existsByUsername(username)) {
            throw new AppException(ErrorCode.USERNAME_EXISTED);
        }

        if (userRepository.existsByEmail(email)) {
            throw new AppException(ErrorCode.EMAIL_EXISTED);
        }

        LocalDateTime now = LocalDateTime.now();
        RegisterOtpVerification registerOtp = registerOtpVerificationRepository.findByEmail(email)
                .orElse(RegisterOtpVerification.builder().email(email).build());

        LocalDateTime lastSentAt = normalizeCooldownTimestamp(registerOtp.getLastSentAt(), now, email, "register OTP");

        if (lastSentAt != null) {
            LocalDateTime resendAllowedAt = lastSentAt.plusSeconds(otpResendCooldownSeconds);

            if (now.isBefore(resendAllowedAt)) {
                long remainingSeconds = Math.max(1, Duration.between(now, resendAllowedAt).toSeconds());
                throw new AppException(
                        ErrorCode.OTP_RESEND_TOO_SOON,
                        "Bạn vừa yêu cầu OTP. Vui lòng thử lại sau " + remainingSeconds + " giây");
            }
        }

        String otpCode = generateOtpCode();
        registerOtp.setOtpHash(passwordEncoder.encode(otpCode));
        registerOtp.setExpiresAt(now.plusMinutes(otpExpirationMinutes));
        registerOtp.setLastSentAt(now);
        registerOtp.setVerifyAttempts(0);
        registerOtp.setResendCount(registerOtp.getResendCount() + 1);

        registerOtpVerificationRepository.save(registerOtp);
        sendOtpEmail(email, otpCode);
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.getEmail());

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new AppException(ErrorCode.USERNAME_EXISTED);
        }

        if (userRepository.existsByEmail(email)) {
            throw new AppException(ErrorCode.EMAIL_EXISTED);
        }

        validateRegisterOtp(email, request.getOtpCode());

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(email)
                .phoneNumber(request.getPhone())
                .dob(request.getDob())
                .build();

        Set<Role> roles = new HashSet<>();
        Optional<Role> roleUser = roleRepository.findById("USER");
        roleUser.ifPresent(roles::add);
        user.setRoles(roles);
        user.setRole("USER");

        try {
            user = userRepository.save(user);
        } catch (DataIntegrityViolationException e) {
            throw new AppException(ErrorCode.USER_EXISTED);
        }

        registerOtpVerificationRepository.deleteByEmail(email);

        return buildAuthResponse(user);
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        String credential = request.getUsername();
        String loginFailedMessage = "Tài khoản hoặc mật khẩu chưa chính xác";

        User user = userRepository.findByUsernameOrEmail(credential, credential)
                .orElseThrow(() -> new AppException(ErrorCode.LOGIN_FAILED, loginFailedMessage));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(ErrorCode.LOGIN_FAILED, loginFailedMessage);
        }

        log.info("đăng nhập thành công: {}", user.getUsername());
        return buildAuthResponse(user); // Đăng nhập thành công thì build và trả về AuthResponse
    }

    @Override
    @Transactional
    public AuthResponse loginWithOAuth2(String provider, Map<String, Object> attributes) {
        if (provider == null || provider.isBlank()) {
            throw new AppException(ErrorCode.INVALID_REQUEST, "Provider OAuth2 không hợp lệ");
        }
        if (attributes == null || attributes.isEmpty()) {
            throw new AppException(ErrorCode.INVALID_REQUEST, "Dữ liệu người dùng OAuth2 trống");
        }

        String normalizedProvider = provider.trim().toLowerCase(Locale.ROOT);
        String providerId = extractProviderId(normalizedProvider, attributes);
        String email = normalizeEmail(extractRequiredAttribute(attributes, "email"));

        User user = userRepository.findByProviderAndProviderId(normalizedProvider, providerId)
                .orElseGet(() -> userRepository.findByEmail(email).orElse(null));

        if (user == null) {
            user = User.builder()
                    .username(generateUniqueUsername(email, normalizedProvider))
                    .password(passwordEncoder.encode(normalizedProvider + ":oauth2:" + providerId))
                    .firstName(firstNonBlank(extractAttribute(attributes, "given_name"),
                            extractAttribute(attributes, "first_name")))
                    .lastName(firstNonBlank(extractAttribute(attributes, "family_name"),
                            extractAttribute(attributes, "last_name")))
                    .email(email)
                    .provider(normalizedProvider)
                    .providerId(providerId)
                    .role(DEFAULT_USER_ROLE)
                    .build();
            assignDefaultRole(user);
            user = userRepository.save(user);
        } else {
            user.setProvider(normalizedProvider);
            user.setProviderId(providerId);

            if (user.getEmail() == null || user.getEmail().isBlank()) {
                user.setEmail(email);
            }
            if (user.getFirstName() == null || user.getFirstName().isBlank()) {
                user.setFirstName(firstNonBlank(extractAttribute(attributes, "given_name"),
                        extractAttribute(attributes, "first_name")));
            }
            if (user.getLastName() == null || user.getLastName().isBlank()) {
                user.setLastName(firstNonBlank(extractAttribute(attributes, "family_name"),
                        extractAttribute(attributes, "last_name")));
            }
            if (user.getRole() == null || user.getRole().isBlank()) {
                user.setRole(DEFAULT_USER_ROLE);
            }
            if (user.getRoles() == null || user.getRoles().isEmpty()) {
                assignDefaultRole(user);
            }

            user = userRepository.save(user);
        }

        log.info("OAuth2 login thành công: provider={}, email={}", normalizedProvider, email);
        return buildAuthResponse(user);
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

    private void validateRegisterOtp(String email, String otpCode) {
        RegisterOtpVerification registerOtp = registerOtpVerificationRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.OTP_NOT_REQUESTED));

        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(registerOtp.getExpiresAt())) {
            registerOtpVerificationRepository.deleteByEmail(email);
            throw new AppException(ErrorCode.OTP_EXPIRED);
        }

        if (registerOtp.getVerifyAttempts() >= otpMaxVerifyAttempts) {
            throw new AppException(ErrorCode.OTP_ATTEMPTS_EXCEEDED);
        }

        if (!passwordEncoder.matches(otpCode, registerOtp.getOtpHash())) {
            registerOtp.setVerifyAttempts(registerOtp.getVerifyAttempts() + 1);
            registerOtpVerificationRepository.save(registerOtp);

            if (registerOtp.getVerifyAttempts() >= otpMaxVerifyAttempts) {
                throw new AppException(ErrorCode.OTP_ATTEMPTS_EXCEEDED);
            }

            throw new AppException(ErrorCode.OTP_INVALID);
        }
    }

    private void sendOtpEmail(String email, String otpCode) {
        EmailMessageDTO emailMessage = EmailMessageDTO.builder()
                .to(email)
                .subject("Mã OTP xác minh đăng ký tài khoản Tennis Court")
                .body(buildOtpEmailContent(otpCode))
                .build();

        try {
            emailProducer.publish(emailMessage);
        } catch (RuntimeException exception) {
            log.error("Không thể đưa email OTP vào hàng đợi cho {}", email, exception);
            throw new AppException(
                    ErrorCode.NOTIFICATION_SEND_FAILED,
                    "Không thể gửi email OTP. Vui lòng thử lại sau ít phút");
        }
    }

    private String buildOtpEmailContent(String otpCode) {
        return "Xin chào,\n\n"
                + "Mã OTP xác minh email của bạn là: " + otpCode + "\n"
                + "Mã có hiệu lực trong " + otpExpirationMinutes + " phút.\n"
                + "Vui lòng không chia sẻ mã này cho bất kỳ ai.\n\n"
                + "Trân trọng,\n"
                + "Tennis Court Management System";
    }

    private String generateOtpCode() {
        return String.format(Locale.ROOT, "%0" + OTP_LENGTH + "d", OTP_RANDOM.nextInt(1_000_000));
    }

    private String normalizeEmail(String email) {
        if (email == null) {
            throw new AppException(ErrorCode.EMAIL_INVALID);
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }

    private void assignDefaultRole(User user) {
        Set<Role> roles = new HashSet<>();
        roleRepository.findById(DEFAULT_USER_ROLE).ifPresent(roles::add);
        user.setRoles(roles);
    }

    private String extractProviderId(String provider, Map<String, Object> attributes) {
        String providerId;
        if ("google".equals(provider)) {
            providerId = extractAttribute(attributes, "sub");
        } else {
            providerId = extractAttribute(attributes, "id");
        }

        if (providerId == null || providerId.isBlank()) {
            providerId = firstNonBlank(extractAttribute(attributes, "id"), extractAttribute(attributes, "sub"));
        }
        if (providerId == null || providerId.isBlank()) {
            throw new AppException(ErrorCode.INVALID_REQUEST, "Thiếu providerId từ OAuth2 provider");
        }
        return providerId;
    }

    private String extractRequiredAttribute(Map<String, Object> attributes, String key) {
        String value = extractAttribute(attributes, key);
        if (value == null || value.isBlank()) {
            throw new AppException(ErrorCode.INVALID_REQUEST, "Thiếu thuộc tính bắt buộc: " + key);
        }
        return value;
    }

    private String extractAttribute(Map<String, Object> attributes, String key) {
        Object value = attributes.get(key);
        if (value == null) {
            return null;
        }
        String text = String.valueOf(value).trim();
        return text.isEmpty() ? null : text;
    }

    private String firstNonBlank(String first, String second) {
        if (first != null && !first.isBlank()) {
            return first;
        }
        if (second != null && !second.isBlank()) {
            return second;
        }
        return null;
    }

    private String generateUniqueUsername(String email, String provider) {
        String emailPrefix = email.split("@", 2)[0]
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9._-]", "");
        String base = emailPrefix.isBlank() ? provider + "_user" : emailPrefix;

        String candidate = base;
        int suffix = 1;
        while (userRepository.existsByUsername(candidate)) {
            candidate = base + suffix;
            suffix++;
        }
        return candidate;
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

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String email = normalizeEmail(request.getEmail());

        if (!userRepository.existsByEmail(email)) {
            log.info("Yêu cầu quên mật khẩu cho email không tồn tại: {}", email);
            throw new AppException(ErrorCode.USER_NOT_FOUND, "Email không tồn tại trong hệ thống");
        }

        LocalDateTime now = LocalDateTime.now();

        PasswordResetToken forgotOtp = passwordResetTokenRepository.findByEmail(email)
                .orElse(PasswordResetToken.builder()
                        .email(email)
                        .token(generateTokenValue())
                        .build());

        if (forgotOtp.getToken() == null || forgotOtp.getToken().isBlank()) {
            forgotOtp.setToken(generateTokenValue());
        }
        forgotOtp.setUsed(false);

        LocalDateTime lastSentAt = normalizeCooldownTimestamp(forgotOtp.getLastSentAt(), now, email,
                "forgot password OTP");

        if (lastSentAt != null) {
            LocalDateTime resendAllowedAt = lastSentAt.plusSeconds(forgotPasswordOtpResendCooldownSeconds);

            if (now.isBefore(resendAllowedAt)) {
                long remainingSeconds = Math.max(1, Duration.between(now, resendAllowedAt).toSeconds());
                throw new AppException(
                        ErrorCode.OTP_RESEND_TOO_SOON,
                        "Bạn vừa yêu cầu OTP. Vui lòng thử lại sau " + remainingSeconds + " giây");
            }
        }

        String otpCode = generateOtpCode();

        forgotOtp.setOtpHash(passwordEncoder.encode(otpCode));
        forgotOtp.setExpiresAt(now.plusMinutes(forgotPasswordOtpExpirationMinutes));
        forgotOtp.setCreatedAt(now);
        forgotOtp.setLastSentAt(now);
        forgotOtp.setVerifiedAt(null);
        forgotOtp.setVerifyAttempts(0);
        forgotOtp.setResendCount(forgotOtp.getResendCount() + 1);

        passwordResetTokenRepository.save(forgotOtp);

        sendForgotPasswordOtpEmail(email, otpCode);
    }

    @Override
    @Transactional
    public void verifyForgotPasswordOtp(ForgotPasswordVerifyOtpRequest request) {
        String email = normalizeEmail(request.getEmail());

        PasswordResetToken forgotOtp = passwordResetTokenRepository.findByEmail(email)
                .orElseThrow(
                        () -> new AppException(ErrorCode.OTP_NOT_REQUESTED, "Bạn chưa yêu cầu OTP khôi phục mật khẩu"));

        LocalDateTime now = LocalDateTime.now();

        if (now.isAfter(forgotOtp.getExpiresAt())) {
            passwordResetTokenRepository.deleteByEmail(email);
            throw new AppException(ErrorCode.OTP_EXPIRED, "Mã OTP đã hết hạn");
        }

        if (forgotOtp.getVerifyAttempts() >= forgotPasswordOtpMaxVerifyAttempts) {
            throw new AppException(ErrorCode.OTP_ATTEMPTS_EXCEEDED, "Bạn đã nhập sai OTP quá số lần cho phép");
        }

        if (!passwordEncoder.matches(request.getOtpCode(), forgotOtp.getOtpHash())) {
            forgotOtp.setVerifyAttempts(forgotOtp.getVerifyAttempts() + 1);
            passwordResetTokenRepository.save(forgotOtp);

            if (forgotOtp.getVerifyAttempts() >= forgotPasswordOtpMaxVerifyAttempts) {
                throw new AppException(ErrorCode.OTP_ATTEMPTS_EXCEEDED, "Bạn đã nhập sai OTP quá số lần cho phép");
            }

            throw new AppException(ErrorCode.OTP_INVALID, "OTP không chính xác");
        }

        forgotOtp.setVerifiedAt(now);
        forgotOtp.setVerifyAttempts(0);
        passwordResetTokenRepository.save(forgotOtp);
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String email = normalizeEmail(request.getEmail());

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.INVALID_REQUEST, "Mật khẩu xác nhận không khớp");
        }

        PasswordResetToken forgotOtp = passwordResetTokenRepository.findByEmail(email)
                .orElseThrow(
                        () -> new AppException(ErrorCode.OTP_NOT_REQUESTED, "Bạn chưa yêu cầu OTP khôi phục mật khẩu"));

        LocalDateTime now = LocalDateTime.now();

        if (forgotOtp.getVerifiedAt() == null) {
            throw new AppException(ErrorCode.OTP_REQUIRED, "Vui lòng xác minh OTP trước khi đổi mật khẩu");
        }

        if (now.isAfter(forgotOtp.getExpiresAt())) {
            passwordResetTokenRepository.deleteByEmail(email);
            throw new AppException(ErrorCode.OTP_EXPIRED, "Mã OTP đã hết hạn");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        passwordResetTokenRepository.deleteByEmail(email);
    }

    private void sendForgotPasswordOtpEmail(String email, String otpCode) {
        EmailMessageDTO emailMessage = EmailMessageDTO.builder()
                .to(email)
                .subject("Mã OTP khôi phục mật khẩu Tennis Court")
                .body(buildForgotPasswordOtpEmailContent(otpCode))
                .build();

        try {
            emailProducer.publish(emailMessage);
        } catch (RuntimeException exception) {
            log.error("Không thể đưa email OTP khôi phục mật khẩu vào hàng đợi cho {}", email, exception);
            throw new AppException(
                    ErrorCode.NOTIFICATION_SEND_FAILED,
                    "Không thể gửi email OTP khôi phục mật khẩu. Vui lòng thử lại sau ít phút");
        }
    }

    private String buildForgotPasswordOtpEmailContent(String otpCode) {
        return "Xin chào,\n\n"
                + "Mã OTP khôi phục mật khẩu của bạn là: " + otpCode + "\n"
                + "Mã có hiệu lực trong " + forgotPasswordOtpExpirationMinutes + " phút.\n"
                + "Vui lòng không chia sẻ mã này cho bất kỳ ai.\n\n"
                + "Trân trọng,\n"
                + "Tennis Court Management System";
    }

    private LocalDateTime normalizeCooldownTimestamp(LocalDateTime lastSentAt, LocalDateTime now, String email,
            String flowName) {
        if (lastSentAt == null) {
            return null;
        }

        LocalDateTime suspiciousFutureThreshold = now.plusMinutes(5);
        if (lastSentAt.isAfter(suspiciousFutureThreshold)) {
            log.warn("Detected suspicious future lastSentAt for {} flow and email {}: {}. Ignoring cooldown state.",
                    flowName, email, lastSentAt);
            return null;
        }

        return lastSentAt;
    }

    private String generateTokenValue() {
        return UUID.randomUUID().toString().replace("-", "");
    }
}
