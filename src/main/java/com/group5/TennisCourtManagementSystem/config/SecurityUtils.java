package com.group5.TennisCourtManagementSystem.config;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

// Utility class để lấy thông tin user từ SecurityContext
// => Thay vì parse JWT nhiều lần, lấy trực tiếp từ context đã được parse sẵn trong Filter
@Component
public class SecurityUtils {

    // Lấy JWT token đã được parse từ SecurityContext
    public Jwt getJwt() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof Jwt jwt) {
            return jwt;
        }
        return null;
    }

    // Lấy username từ JWT trong SecurityContext
    public String getCurrentUsername() {
        Jwt jwt = getJwt();
        return jwt != null ? jwt.getSubject() : null;
    }

    // Lấy userId từ JWT trong SecurityContext
    public Long getCurrentUserId() {
        Jwt jwt = getJwt();
        return jwt != null ? jwt.getClaim("userId") : null;
    }

    // Lấy email từ JWT trong SecurityContext
    public String getCurrentEmail() {
        Jwt jwt = getJwt();
        return jwt != null ? jwt.getClaim("email") : null;
    }

    // Lấy scope từ JWT trong SecurityContext -> ở đây là roles do bên kia mình đã
    // truyền vào roles trong phần .claim
    public String getCurrentScope() {
        Jwt jwt = getJwt();
        return jwt != null ? jwt.getClaim("scope") : null;
    }

    // Lấy token type (ACCESS/REFRESH) từ JWT trong SecurityContext
    public String getTokenType() {
        Jwt jwt = getJwt();
        return jwt != null ? jwt.getClaim("tokenType") : null;
    }

    // Kiểm tra user hiện tại có authenticated không
    public boolean isAuthenticated() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.isAuthenticated();
    }

    // Lấy toàn bộ thông tin user dưới dạng JwtUserDetails
    public JwtUserDetails getCurrentUser() {
        Jwt jwt = getJwt();
        if (jwt == null) {
            return null;
        }

        return JwtUserDetails.builder()
                .userId(jwt.getClaim("userId"))
                .username(jwt.getSubject())
                .email(jwt.getClaim("email"))
                .scope(jwt.getClaim("scope"))
                .tokenType(jwt.getClaim("tokenType"))
                .build();
    }
}
