package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.response.MarketingCampaignChatResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.MarketingCampaignSessionResponse;

import java.util.List;

public interface MarketingCampaignService {
    MarketingCampaignSessionResponse createSession(Long userId);

    List<MarketingCampaignSessionResponse> getSessions(Long userId);

    MarketingCampaignSessionResponse getSession(Long userId, String sessionId);

    MarketingCampaignChatResponse sendMessage(Long userId, String sessionId, String message);

    MarketingCampaignSessionResponse finalizeSession(Long userId, String sessionId);

    byte[] exportPdf(Long userId, String sessionId);
}