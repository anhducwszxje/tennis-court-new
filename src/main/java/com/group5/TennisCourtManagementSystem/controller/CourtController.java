package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.CourtRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.CourtResponse;
import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.DTO.mapper.CourtMapper;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.service.CourtService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/courts")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class CourtController {

    CourtService courtService;
    CourtMapper courtMapper;

    @GetMapping
    public ApiResponse<List<CourtResponse>> getAllCourts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) List<String> surfaceType,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice) {
        List<Court> courts = courtService.filterCourts(search, surfaceType, minPrice, maxPrice);
        List<CourtResponse> responses = courts.stream()
                .map(courtMapper::toResponse)
                .collect(Collectors.toList());
        
        return ApiResponse.<List<CourtResponse>>builder()
                .code(1000)
                .message("Courts retrieved successfully")
                .result(responses)
                .build();
    }

    @GetMapping("/{id}")
    public ApiResponse<CourtResponse> getCourtById(@PathVariable Long id) {
        Court court = courtService.getCourtById(id)
                .orElseThrow(() -> new AppException(ErrorCode.COURT_NOT_FOUND));
        
        return ApiResponse.<CourtResponse>builder()
                .code(1000)
                .message("Court retrieved successfully")
                .result(courtMapper.toResponse(court))
                .build();
    }

    @PostMapping
    public ApiResponse<CourtResponse> createCourt(
            @Valid @ModelAttribute CourtRequest request,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        Court court = courtMapper.toEntity(request);
        Court createdCourt = courtService.createCourt(court, image);
        
        return ApiResponse.<CourtResponse>builder()
                .code(1000)
                .message("Court created successfully")
                .result(courtMapper.toResponse(createdCourt))
                .build();
    }

    @PutMapping("/{id}")
    public ApiResponse<CourtResponse> updateCourt(
            @PathVariable Long id,
            @Valid @ModelAttribute CourtRequest request,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        Court courtDetails = courtMapper.toEntity(request);
        Court updatedCourt = courtService.updateCourt(id, courtDetails, image);
        
        return ApiResponse.<CourtResponse>builder()
                .code(1000)
                .message("Court updated successfully")
                .result(courtMapper.toResponse(updatedCourt))
                .build();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteCourt(@PathVariable Long id) {
        courtService.deleteCourt(id);
        return ApiResponse.<Void>builder()
                .code(1000)
                .message("Court deleted successfully")
                .build();
    }
}
