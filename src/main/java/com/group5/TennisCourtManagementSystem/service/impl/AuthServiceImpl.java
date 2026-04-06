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
import java.util.Map;
import java.util.UUID;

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
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }

        log.info("đăng nhập thành công: {}", user.getUsername());
        return buildAuthResponse(user); // Đăng nhập thành công thì build và trả về AuthResponse
    }

    @Override
    public AuthResponse loginWithGoogle(Map<String, Object> attributes) {
        return loginWithOAuth2("google", attributes);
    }

    @Override
    public AuthResponse loginWithOAuth2(String provider, Map<String, Object> attributes) {
        String normalizedProvider = normalizeProvider(provider);
        String providerId = resolveProviderId(normalizedProvider, attributes);
        String email = getAttribute(attributes, "email");
        String displayName = getAttribute(attributes, "name");
        String givenName = firstNonBlank(getAttribute(attributes, "given_name"), getAttribute(attributes, "first_name"));
        String familyName = firstNonBlank(getAttribute(attributes, "family_name"), getAttribute(attributes, "last_name"));

        // Try to find user by provider + providerId first (for existing users)
        User user = userRepository.findByProviderAndProviderId(normalizedProvider, providerId)
                .orElseGet(() -> {
                    // If email is available, try to find by email
                    if (email != null && !email.isBlank()) {
                        return userRepository.findByEmail(email)
                                .map(existingUser -> updateOAuthProfile(existingUser, normalizedProvider, providerId, displayName, givenName, familyName))
                                .orElseGet(() -> createOAuthUser(normalizedProvider, email, providerId, displayName, givenName, familyName));
                    } else {
                        // If no email, create a temporary email from provider + providerId
                        String tempEmail = normalizedProvider.toLowerCase() + "_" + providerId + "@oauth.local";
                        return createOAuthUser(normalizedProvider, tempEmail, providerId, displayName, givenName, familyName);
                    }
                });

        log.info("{} login thành công: {}", normalizedProvider, user.getEmail());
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

    private AuthResponse buildAuthResponse(User user) {
        User tokenUser = user;
        if (user.getUserID() != null) {
            tokenUser = userRepository.findByIdWithRolesAndPermissions(user.getUserID())
                    .orElse(user);
        }

        return AuthResponse.builder()
                .accessToken(jwtUtil.generateAccessToken(tokenUser))
                .accessTokenExp(jwtUtil.getAccessTokenDuration())
                .refreshToken(jwtUtil.generateRefreshToken(tokenUser))
                .refreshTokenExp(jwtUtil.getRefreshTokenDuration())
                .username(tokenUser.getUsername())
                .email(tokenUser.getEmail())
                .userId(tokenUser.getUserID())
                .build();
    }

    private User createOAuthUser(String provider, String email, String providerId, String displayName, String givenName, String familyName) {
        String baseUsername = resolveUsername(email, displayName);
        String username = resolveUniqueUsername(baseUsername);

        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                .firstName(resolveFirstName(givenName, displayName))
                .lastName(resolveLastName(familyName, displayName))
                .email(email)
                .provider(provider)
                .providerId(providerId)
                .build();

        assignDefaultRole(user);
        return userRepository.save(user);
    }

    private User updateOAuthProfile(User user, String provider, String providerId, String displayName, String givenName, String familyName) {
        boolean updated = false;

        if (user.getProvider() == null || user.getProvider().isBlank()) {
            user.setProvider(provider);
            updated = true;
        }

        if (providerId != null && !providerId.isBlank() && (user.getProviderId() == null || user.getProviderId().isBlank())) {
            user.setProviderId(providerId);
            updated = true;
        }

        if ((user.getFirstName() == null || user.getFirstName().isBlank()) && resolveFirstName(givenName, displayName) != null) {
            user.setFirstName(resolveFirstName(givenName, displayName));
            updated = true;
        }

        if ((user.getLastName() == null || user.getLastName().isBlank()) && resolveLastName(familyName, displayName) != null) {
            user.setLastName(resolveLastName(familyName, displayName));
            updated = true;
        }

        if (updated) {
            user = userRepository.save(user);
        }

        return user;
    }

    private void assignDefaultRole(User user) {
        Set<Role> roles = new HashSet<>();
        Optional<Role> roleUser = roleRepository.findById("USER");
        roleUser.ifPresent(roles::add);
        user.setRoles(roles);
    }

    private String resolveUsername(String email, String displayName) {
        String candidate = sanitizeUsername(displayName);
        if (candidate == null || candidate.isBlank()) {
            candidate = email.contains("@") ? email.substring(0, email.indexOf('@')) : email;
        }

        return sanitizeUsername(candidate);
    }

    private String resolveUniqueUsername(String baseUsername) {
        String candidate = baseUsername;
        int suffix = 1;

        while (userRepository.existsByUsername(candidate)) {
            candidate = baseUsername + suffix;
            suffix++;
        }

        return candidate;
    }

    private String sanitizeUsername(String value) {
        if (value == null) {
            return null;
        }

        String sanitized = value.trim().toLowerCase().replaceAll("[^a-z0-9._-]", "_");
        return sanitized.isBlank() ? null : sanitized;
    }

    private String resolveFirstName(String givenName, String displayName) {
        if (givenName != null && !givenName.isBlank()) {
            return givenName.trim();
        }

        if (displayName != null && !displayName.isBlank()) {
            String[] parts = displayName.trim().split("\\s+");
            return parts.length > 0 ? parts[0] : displayName.trim();
        }

        return null;
    }

    private String resolveLastName(String familyName, String displayName) {
        if (familyName != null && !familyName.isBlank()) {
            return familyName.trim();
        }

        if (displayName != null && !displayName.isBlank()) {
            String[] parts = displayName.trim().split("\\s+");
            if (parts.length > 1) {
                StringBuilder builder = new StringBuilder();
                for (int i = 1; i < parts.length; i++) {
                    if (i > 1) {
                        builder.append(' ');
                    }
                    builder.append(parts[i]);
                }
                return builder.toString();
            }
        }

        return null;
    }

    private String getAttribute(Map<String, Object> attributes, String key) {
        Object value = attributes.get(key);
        return value != null ? value.toString() : null;
    }

    private String normalizeProvider(String provider) {
        return provider == null ? "" : provider.trim().toUpperCase();
    }

    private String resolveProviderId(String provider, Map<String, Object> attributes) {
        if ("FACEBOOK".equals(provider)) {
            return getAttribute(attributes, "id");
        }

        return getAttribute(attributes, "sub");
    }

    private String firstNonBlank(String first, String second) {
        if (first != null && !first.isBlank()) {
            return first;
        }
        return second;
    }
}
