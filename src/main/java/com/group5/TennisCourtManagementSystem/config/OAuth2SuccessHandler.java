package com.group5.TennisCourtManagementSystem.config;

import com.group5.TennisCourtManagementSystem.DTO.response.AuthResponse;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final AuthService authService;

    @Value("${app.oauth2.success-redirect-uri:http://localhost:5173/login-success}")
    private String successRedirectUri;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        try {
            OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
            Map<String, Object> attributes = oauth2User.getAttributes();

            AuthResponse authResponse = authService.loginWithGoogle(attributes);

            String redirectUrl = UriComponentsBuilder.fromUriString(successRedirectUri)
                    .queryParam("accessToken", authResponse.getAccessToken())
                    .queryParam("refreshToken", authResponse.getRefreshToken())
                    .queryParam("username", authResponse.getUsername())
                    .queryParam("email", authResponse.getEmail())
                    .queryParam("userId", authResponse.getUserId())
                    .build(true)
                    .toUriString();

            response.sendRedirect(redirectUrl);
        } catch (AppException ex) {
            log.error("Google OAuth login failed: {}", ex.getMessage());
            response.sendRedirect("http://localhost:5173/login?oauth2Error=google_login_failed");
        } catch (Exception ex) {
            log.error("Unexpected error during Google OAuth login", ex);
            response.sendRedirect("http://localhost:5173/login?oauth2Error=google_login_failed");
        }
    }
}


