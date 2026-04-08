package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.PromotionApplyRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.PromotionRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.PromotionResponse;
import com.group5.TennisCourtManagementSystem.service.PromotionService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/promotions")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PromotionController {
    PromotionService promotionService;

    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @PostMapping
    public ApiResponse<PromotionResponse> create(@RequestBody @Valid PromotionRequest request) {
        PromotionResponse result = promotionService.createPromotion(request);
        return ApiResponse.<PromotionResponse>builder()
                .code(1000)
                .message("Promotion created successfully")
                .result(result)
                .build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @PutMapping("/{id}")
    public ApiResponse<PromotionResponse> update(@PathVariable Long id, @RequestBody @Valid PromotionRequest request) {
        PromotionResponse result = promotionService.updatePromotion(id, request);
        return ApiResponse.<PromotionResponse>builder()
                .code(1000)
                .message("Promotion updated successfully")
                .result(result)
                .build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        promotionService.deletePromotion(id);
        return ApiResponse.<Void>builder()
                .code(1000)
                .message("Promotion deleted successfully")
                .build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @GetMapping
    public ApiResponse<List<PromotionResponse>> getAll() {
        List<PromotionResponse> result = promotionService.getAllPromotions();
        return ApiResponse.<List<PromotionResponse>>builder()
                .code(1000)
                .message("Promotions got successfully")
                .result(result)
                .build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @GetMapping("/{id}")
    public ApiResponse<PromotionResponse> getById(@PathVariable Long id) {
        PromotionResponse result = promotionService.getPromotionById(id);
        return ApiResponse.<PromotionResponse>builder()
                .code(1000)
                .message("Promotion got successfully")
                .result(result)
                .build();
    }

    @GetMapping("/active")
    public ApiResponse<List<PromotionResponse>> getActive() {
        List<PromotionResponse> result = promotionService.getPromotionActive();
        return ApiResponse.<List<PromotionResponse>>builder()
                .code(1000)
                .message("Active promotions got successfully")
                .result(result)
                .build();
    }

    @PostMapping("/apply")
    public ApiResponse<PromotionResponse> apply(@RequestBody PromotionApplyRequest request) {
        PromotionResponse result = promotionService.applyPromotionToBooking(
                request.getBookingId(),
                request.getPromotionCode()
        );
        return ApiResponse.<PromotionResponse>builder()
                .code(1000)
                .message("Promotion applied successfully")
                .result(result)
                .build();
    }
}
