package com.group5.TennisCourtManagementSystem.DTO.response;

import com.group5.TennisCourtManagementSystem.ai.marketing.MarketingCampaignContextSnapshot;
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
public class MarketingCampaignChatResponse {
    private String reply;
    private String sessionId;
    private LocalDateTime timestamp;
    private boolean canExport;
    private List<String> contextHighlights;
    private MarketingCampaignSessionResponse session;
}