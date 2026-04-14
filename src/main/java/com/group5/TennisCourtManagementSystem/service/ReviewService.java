package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.ReviewRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ReviewService {

    ReviewResponse createReview(ReviewRequest request, List<MultipartFile> images);

    ReviewResponse getReviewById(Long id);

    List<ReviewResponse> getAllReviews();

    ReviewResponse updateReview(Long id, ReviewRequest request);

    void deleteReview(Long id);

    List<ReviewResponse> getReviewsByCourtId(Long courtId);
    
    Double getAverageRatingByCourtId(Long courtId);

    Long countReviewsByCourtId(Long courtId);
}
