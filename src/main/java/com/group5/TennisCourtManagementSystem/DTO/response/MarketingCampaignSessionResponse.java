package com.group5.TennisCourtManagementSystem.DTO.response;

import com.group5.TennisCourtManagementSystem.ai.marketing.MarketingCampaignSession;
import com.group5.TennisCourtManagementSystem.ai.marketing.MarketingCampaignStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketingCampaignSessionResponse {
    private String sessionId;
    private String title;
    private String objective;
    private MarketingCampaignStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime finalizedAt;
    private LocalDateTime exportedAt;
    private int messageCount;
    private String finalRecommendation;
    private boolean canExport;
    private List<MarketingCampaignMessageResponse> messages;

    public static MarketingCampaignSessionResponse from(MarketingCampaignSession session) {
        return MarketingCampaignSessionResponse.builder()
                .sessionId(session.getSessionId())
                .title(session.getTitle())
                .objective(session.getObjective())
                .status(session.getStatus())
                .createdAt(session.getCreatedAt())
                .updatedAt(session.getUpdatedAt())
                .finalizedAt(session.getFinalizedAt())
                .exportedAt(session.getExportedAt())
                .messageCount(session.getMessages() == null ? 0 : session.getMessages().size())
                .finalRecommendation(session.getFinalRecommendation())
                .canExport(session.getStatus() == MarketingCampaignStatus.FINALIZED || session.getStatus() == MarketingCampaignStatus.EXPORTED)
                .messages(session.getMessages() == null ? List.of() : session.getMessages().stream().map(MarketingCampaignMessageResponse::from).toList())
                .build();
    }
}