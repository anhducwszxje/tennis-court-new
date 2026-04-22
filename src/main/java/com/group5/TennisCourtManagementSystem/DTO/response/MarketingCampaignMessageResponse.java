package com.group5.TennisCourtManagementSystem.DTO.response;

import com.group5.TennisCourtManagementSystem.ai.marketing.MarketingCampaignMessage;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketingCampaignMessageResponse {
    private String role;
    private String content;
    private LocalDateTime createdAt;

    public static MarketingCampaignMessageResponse from(MarketingCampaignMessage message) {
        return MarketingCampaignMessageResponse.builder()
                .role(message.getRole())
                .content(message.getContent())
                .createdAt(message.getCreatedAt())
                .build();
    }
}