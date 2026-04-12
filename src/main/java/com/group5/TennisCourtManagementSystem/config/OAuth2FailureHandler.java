package com.group5.TennisCourtManagementSystem.config;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;

@Component
public class OAuth2FailureHandler implements AuthenticationFailureHandler {

    private static final Logger logger = LoggerFactory.getLogger(OAuth2FailureHandler.class);

    @Value("${app.oauth2.failure-redirect-uri:http://localhost:5173/login}")
    private String failureRedirectUri;

    @Override
    public void onAuthenticationFailure(HttpServletRequest request,
                                        HttpServletResponse response,
                                        AuthenticationException exception) throws IOException, ServletException {
        String errorCode = "oauth_login_failed";
        String errorDescription = exception.getMessage();
        if (exception instanceof OAuth2AuthenticationException oAuth2Ex) {
            errorCode = oAuth2Ex.getError().getErrorCode();
            if (oAuth2Ex.getError().getDescription() != null && !oAuth2Ex.getError().getDescription().isBlank()) {
                errorDescription = oAuth2Ex.getError().getDescription();
            }
        }

        String normalizedErrorCode = sanitizeOAuthValue(errorCode, "oauth_login_failed");
        String normalizedErrorDescription = sanitizeOAuthValue(errorDescription, "");

        logger.error("OAuth2 login failed: {} - {}", normalizedErrorCode, normalizedErrorDescription, exception);

        UriComponentsBuilder redirectBuilder = UriComponentsBuilder
            .fromUriString(failureRedirectUri == null ? "http://localhost:5173/login" : failureRedirectUri)
            .queryParam("oauth2Error", normalizedErrorCode);

        if (!normalizedErrorDescription.isBlank()) {
            redirectBuilder.queryParam("oauth2ErrorDescription", normalizedErrorDescription);
        }

        String redirectUrl = redirectBuilder
            .build()
            .encode()
            .toUriString();

        response.sendRedirect(redirectUrl);
    }

    private String sanitizeOAuthValue(String value, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }

        String sanitized = value.trim().replace("[", "").replace("]", "");
        return sanitized.isBlank() ? fallback : sanitized;
    }
}
