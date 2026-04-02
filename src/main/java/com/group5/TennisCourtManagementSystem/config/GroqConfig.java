package com.group5.TennisCourtManagementSystem.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "groq")
public class GroqConfig {
    private boolean enabled = true;
    private String apiKey;
    private String model;
    private int maxTokens = 1024;
}

