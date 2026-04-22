package com.group5.TennisCourtManagementSystem.DTO.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketingCampaignChatRequest {
    @NotBlank(message = "Message must not be blank")
    private String message;

    private String sessionId;
}