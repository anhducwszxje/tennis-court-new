package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.service.ImageService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/images")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ImageController {

    ImageService imageService;

    @DeleteMapping("/{imageId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteImage(@PathVariable Long imageId) {
        imageService.deleteImage(imageId);
        return ApiResponse.<Void>builder()
                .code(0)
                .message("Image deleted successfully")
                .build();
    }

    @PostMapping("/migrate-to-cloudinary")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> migrateToCloudinary(
            @RequestParam(value = "limit", required = false) Integer limit) {
        Map<String, Object> result = imageService.migrateLocalImagesToCloudinary(limit);
        return ApiResponse.<Map<String, Object>>builder()
                .code(0)
                .message("Image migration executed")
                .result(result)
                .build();
    }
}
