package com.group5.TennisCourtManagementSystem.ai.marketing;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketingCampaignSession {
    private String sessionId;
    private Long userId;
    private String title;
    private String objective;
    @Builder.Default
    private MarketingCampaignStatus status = MarketingCampaignStatus.DRAFT;
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
    private LocalDateTime finalizedAt;
    private LocalDateTime exportedAt;
    private String finalRecommendation;
    private String lastContextSnapshot;
    @Builder.Default
    private List<MarketingCampaignMessage> messages = new ArrayList<>();

    public void touch() {
        this.updatedAt = LocalDateTime.now();
    }

    public void addMessage(String role, String content) {
        this.messages.add(MarketingCampaignMessage.builder()
                .role(role)
                .content(content)
                .build());
        touch();
    }
}