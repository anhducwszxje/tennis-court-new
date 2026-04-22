package com.group5.TennisCourtManagementSystem.ai.marketing;

import java.util.List;

public record MarketingCampaignContextSnapshot(
        String overview,
        List<String> activePromotions,
        List<String> recentReviews,
        List<String> recentBookings,
        List<String> activeCourts,
        String bestPromotion,
        String topCourt
) {
}