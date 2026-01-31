package com.group5.TennisCourtManagementSystem.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.Arrays;
import java.util.List;

/**
 * CORS Configuration - Cho phép Frontend (React) kết nối với Backend (Spring Boot).
 * Giải thích:
 * - Frontend chạy trên localhost:5173 (Vite)
 * - Backend chạy trên localhost:8080 (Spring Boot)
 * - Trình duyệt chặn cross-origin requests nếu không cấu hình CORS
 */
@Configuration
public class CorsConfig {

    // 5173 cho React Vite, 3000 cho React Create App
    @Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000}")
    private String allowedOrigins;

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration corsConfiguration = new CorsConfiguration();

        // Cho phép các origin (frontend URLs)
        List<String> origins = Arrays.asList(allowedOrigins.split(","));
        corsConfiguration.setAllowedOrigins(origins);

        // Cho phép tất cả các HTTP methods
        corsConfiguration.setAllowedMethods(Arrays.asList(
                "GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"
        ));

        // Cho phép tất cả headers
        corsConfiguration.setAllowedHeaders(Arrays.asList(
                "Authorization",
                "Content-Type",
                "Accept",
                "Origin",
                "X-Requested-With",
                "Access-Control-Request-Method",
                "Access-Control-Request-Headers"
        ));

        // Cho phép gửi credentials (cookies, authorization headers)
        corsConfiguration.setAllowCredentials(true);

        // Expose headers để frontend có thể đọc
        corsConfiguration.setExposedHeaders(Arrays.asList(
                "Authorization",
                "Content-Disposition"
        ));

        // Cache preflight request trong 1 giờ
        corsConfiguration.setMaxAge(3600L);

        // Áp dụng CORS cho tất cả endpoints
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfiguration);

        return new CorsFilter(source);
    }
}

