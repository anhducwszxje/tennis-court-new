package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.ReviewRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;
import com.group5.TennisCourtManagementSystem.service.ReviewService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class ReviewController {

    ReviewService reviewService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<ReviewResponse> postReview(
            @RequestPart("data") @Valid ReviewRequest request,
            @RequestPart(value = "images", required = false) List<MultipartFile> images){
        ReviewResponse result = reviewService.createReview(request, images);
        return ApiResponse.<ReviewResponse>builder()
                .code(1000)
                .message("Review created successfully")
                .result(result)
                .build();
    }

    @GetMapping("/{id}")
    public ApiResponse<ReviewResponse> getReview(@PathVariable Long id){
        ReviewResponse result = reviewService.getReviewById(id);
        return ApiResponse.<ReviewResponse>builder()
                .code(1000)
                .message("Review got successfully")
                .result(result)
                .build();
    }

    @GetMapping
    public ApiResponse<List<ReviewResponse>> getAllReviews(){
        List<ReviewResponse> result = reviewService.getAllReviews();
        return ApiResponse.<List<ReviewResponse>>builder()
                .code(1000)
                .message("Reviews got successfully")
                .result(result)
                .build();
    }

    @GetMapping("/court/{courtId}")
    public ApiResponse<List<ReviewResponse>> getReviewsByCourtId(@PathVariable Long courtId){
        List<ReviewResponse> result = reviewService.getReviewsByCourtId(courtId);
        return ApiResponse.<List<ReviewResponse>>builder()
                .code(1000)
                .message("Reviews for court got successfully")
                .result(result)
                .build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @PutMapping("/{id}")
    public ApiResponse<ReviewResponse> updateReview(@PathVariable Long id, @RequestBody @Valid ReviewRequest request){
        ReviewResponse result = reviewService.updateReview(id, request);
        return ApiResponse.<ReviewResponse>builder()
                .code(1000)
                .message("update successfully")
                .result(result)
                .build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteReview(@PathVariable Long id){
        reviewService.deleteReview(id);
        return ApiResponse.<Void>builder()
                .code(1000)
                .message("delete successfully")
                .build();
    }

    @GetMapping("/court/{courtId}/average-rating")
    public ApiResponse<Double> getAverageRatingByCourtId(@PathVariable Long courtId) {
        Double averageRating = reviewService.getAverageRatingByCourtId(courtId);
        return ApiResponse.<Double>builder()
                .code(1000)
                .message("Average rating retrieved successfully")
                .result(averageRating)
                .build();
    }

    @GetMapping("/court/{courtId}/review-count")
    public ApiResponse<Long> countReviewsByCourtId(@PathVariable Long courtId) {
        Long reviewCount = reviewService.countReviewsByCourtId(courtId);
        return ApiResponse.<Long>builder()
                .code(1000)
                .message("Review count retrieved successfully")
                .result(reviewCount)
                .build();    
    }
}
