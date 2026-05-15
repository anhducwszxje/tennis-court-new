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
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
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

    @Value("${app.oauth2.success-redirect-uri}")
    private String successRedirectUri;

    @Value("${app.oauth2.failure-redirect-uri}")
    private String failureRedirectUri;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        try {
            OAuth2AuthenticationToken oauth2AuthenticationToken = (OAuth2AuthenticationToken) authentication;
            String provider = oauth2AuthenticationToken.getAuthorizedClientRegistrationId();
            OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
            Map<String, Object> attributes = oauth2User.getAttributes();

            AuthResponse authResponse = authService.loginWithOAuth2(provider, attributes);

            String redirectUrl = UriComponentsBuilder.fromUriString(successRedirectUri)
                    .queryParam("provider", provider)
                    .queryParam("accessToken", authResponse.getAccessToken())
                    .queryParam("refreshToken", authResponse.getRefreshToken())
                    .queryParam("username", authResponse.getUsername())
                    .queryParam("email", authResponse.getEmail())
                    .queryParam("userId", authResponse.getUserId())
                    .build(true)
                    .toUriString();

            response.sendRedirect(redirectUrl);
        } catch (AppException ex) {
            log.error("OAuth login failed: {}", ex.getMessage());
            response.sendRedirect(buildFailureRedirectUrl());
        } catch (Exception ex) {
            log.error("Unexpected error during OAuth login", ex);
            response.sendRedirect(buildFailureRedirectUrl());
        }
    }

    private String buildFailureRedirectUrl() {
        return UriComponentsBuilder.fromUriString(failureRedirectUri)
                .queryParam("oauth2Error", "oauth_login_failed")
                .build()
                .encode()
                .toUriString();
    }
}


