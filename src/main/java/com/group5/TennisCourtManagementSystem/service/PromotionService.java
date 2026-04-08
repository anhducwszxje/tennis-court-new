package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.PromotionRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.PromotionResponse;

import java.util.List;

public interface PromotionService {
    PromotionResponse createPromotion(PromotionRequest request);

    PromotionResponse updatePromotion(Long id, PromotionRequest request);

    PromotionResponse getPromotionById(Long id);

    void deletePromotion(Long id);

    List<PromotionResponse> getAllPromotions();

    List<PromotionResponse> getPromotionActive();

    PromotionResponse getBestPromotion(Long bookingId);

    PromotionResponse applyPromotionToBooking(Long bookingId, String promotionCode);
}
