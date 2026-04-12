package com.group5.TennisCourtManagementSystem.config;

import com.group5.TennisCourtManagementSystem.entity.User;
import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.crypto.MACVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import lombok.AccessLevel;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.text.ParseException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.StringJoiner;

@Component
@Slf4j
@FieldDefaults(level = AccessLevel.PRIVATE)
public class JwtUtil {

    @Value("${jwt.SIGNKEY}")
    @NonFinal
    String signKey;

    @Value("${jwt.access-token-duration:3600}")
    @NonFinal
    long accessTokenDuration; // 1 giờ (lấy từ cấu hình application.yaml)

    @Value("${jwt.refresh-token-duration:604800}")
    @NonFinal
    long refreshTokenDuration; // 7 ngày

    public long getAccessTokenDuration() {
        return accessTokenDuration;
    }

    public long getRefreshTokenDuration() {
        return refreshTokenDuration;
    }

    public String generateAccessToken(User user) {
        return generateToken(user, accessTokenDuration, "ACCESS");
    }

    public String generateRefreshToken(User user) {
        return generateToken(user, refreshTokenDuration, "REFRESH");
    }

    private String generateToken(User user, long durationInSeconds, String tokenType) {
        try {
            JWSHeader jwsHeader = new JWSHeader(JWSAlgorithm.HS512);

            JWTClaimsSet jwtClaimsSet = new JWTClaimsSet.Builder()
                    .subject(user.getUsername())
                    .issuer("TennisCourtManagementSystem")
                    .issueTime(new Date())
                    .expirationTime(new Date(Instant.now().plus(durationInSeconds, ChronoUnit.SECONDS).toEpochMilli()))
                    .claim("userId", user.getUserID())
                    .claim("email", user.getEmail())
                    .claim("scope", buildScope(user))
                    .claim("tokenType", tokenType)
                    .build();

            Payload payload = new Payload(jwtClaimsSet.toJSONObject());
            JWSObject jwsObject = new JWSObject(jwsHeader, payload);

            jwsObject.sign(new MACSigner(signKey.getBytes()));
            return jwsObject.serialize();
        } catch (JOSEException ex) {
            log.error("Lỗi khi tạo token: {}", ex.getMessage());
            throw new RuntimeException("Lỗi khi tạo token", ex);
        }
    }

    private String buildScope(User user) {
        StringJoiner stringJoiner = new StringJoiner(" ");

        if (user.getRoles() != null && !user.getRoles().isEmpty()) {
            user.getRoles().forEach(role -> {
                stringJoiner.add("ROLE_" + role.getName());
                if (role.getPermissions() != null) {
                    role.getPermissions().forEach(permission -> stringJoiner.add(permission.getName()));
                }
            });
            return stringJoiner.toString();
        }

        // Backward compatibility for legacy records that have only users.role.
        if (user.getRole() != null && !user.getRole().isBlank()) {
            stringJoiner.add("ROLE_" + user.getRole().trim());
        }

        return stringJoiner.toString();
    }

    public boolean validateToken(String token) {
        try {
            SignedJWT signedJWT = verifyToken(token);
            return signedJWT != null;
        } catch (Exception ex) {
            log.error("Token validation thất bại: {}", ex.getMessage());
            return false;
        }
    }

    public SignedJWT verifyToken(String token) throws JOSEException, ParseException {
        JWSVerifier verifier = new MACVerifier(signKey.getBytes());
        SignedJWT signedJWT = SignedJWT.parse(token);

        boolean verified = signedJWT.verify(verifier);
        Date expTime = signedJWT.getJWTClaimsSet().getExpirationTime();
        boolean isExpired = expTime.before(new Date());

        if (!verified || isExpired) {
            return null;
        }
        return signedJWT;
    }

    public String extractUsername(String token) {
        JWTClaimsSet claims = extractAllClaims(token);
        return claims != null ? claims.getSubject() : null;
    }

    public Long extractUserId(String token) {
        JWTClaimsSet claims = extractAllClaims(token);
        try {
            return claims != null ? claims.getLongClaim("userId") : null;
        } catch (ParseException ex) {
            return null;
        }
    }

    public String extractEmail(String token) {
        JWTClaimsSet claims = extractAllClaims(token);
        try {
            return claims != null ? claims.getStringClaim("email") : null;
        } catch (ParseException ex) {
            return null;
        }
    }

    public String extractRole(String token) {
        JWTClaimsSet claims = extractAllClaims(token);
        try {
            return claims != null ? claims.getStringClaim("scope") : null;
        } catch (ParseException ex) {
            return null;
        }
    }

    public String extractTokenType(String token) {
        JWTClaimsSet claims = extractAllClaims(token);
        try {
            return claims != null ? claims.getStringClaim("tokenType") : null;
        } catch (ParseException ex) {
            return null;
        }
    }

    // Parse token 1 lần duy nhất và trả về toàn bộ claims
    // Sử dụng method khi cần lấy nhiều thông tin từ token
    public JWTClaimsSet extractAllClaims(String token) {
        try {
            SignedJWT signedJWT = SignedJWT.parse(token);
            return signedJWT.getJWTClaimsSet();
        } catch (ParseException ex) {
            log.error("Error parsing token: {}", ex.getMessage());
            return null;
        }
    }

    // Lấy toàn bộ thông tin user từ token dưới dạng JwtUserDetails
    public JwtUserDetails extractUserDetails(String token) {
        JWTClaimsSet claims = extractAllClaims(token);
        if (claims == null) {
            return null;
        }

        try {
            return JwtUserDetails.builder()
                    .userId(claims.getLongClaim("userId"))
                    .username(claims.getSubject())
                    .email(claims.getStringClaim("email"))
                    .scope(claims.getStringClaim("scope"))
                    .tokenType(claims.getStringClaim("tokenType"))
                    .build();
        } catch (ParseException ex) {
            return null;
        }
    }

    public boolean isRefreshToken(String token) {
        return "REFRESH".equals(extractTokenType(token));
    }

    public boolean isAccessToken(String token) {
        return "ACCESS".equals(extractTokenType(token));
    }
}