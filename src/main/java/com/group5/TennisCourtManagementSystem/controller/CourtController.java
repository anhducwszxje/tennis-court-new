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

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/courts")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class CourtController {

    CourtService courtService;
    CourtMapper courtMapper;

    // trả sân cho public, sân còn hoạt động, ko bảo trì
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
                .code(0)
                .message("Courts retrieved successfully")
                .result(responses)
                .build();
    }

    @GetMapping("/{courtId}")
    public ApiResponse<CourtResponse> getCourtById(@PathVariable Long courtId) {
        Court court = courtService.getCourtById(courtId)
                .orElseThrow(() -> new AppException(ErrorCode.COURT_NOT_FOUND));
        
        return ApiResponse.<CourtResponse>builder()
                .code(0)
                .message("Court retrieved successfully")
                .result(courtMapper.toResponse(court))
                .build();
    }

    // trả all sân cho admin
    @GetMapping("/admin")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ApiResponse<List<CourtResponse>> getAllCourtsAdmin() {
        List<Court> courts = courtService.getAllCourtsAdmin();
        List<CourtResponse> responses = courts.stream()
                .map(courtMapper::toResponse)
                .collect(Collectors.toList());
        
        return ApiResponse.<List<CourtResponse>>builder()
                .code(0)
                .message("All courts retrieved for admin")
                .result(responses)
                .build();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ApiResponse<CourtResponse> createCourt(
            @Valid @ModelAttribute CourtRequest request,
            @RequestParam(value = "images", required = false) List<MultipartFile> images) {
        Court court = courtMapper.toEntity(request);
        Court createdCourt = courtService.createCourt(court, images);
        
        return ApiResponse.<CourtResponse>builder()
                .code(0)
                .message("Court created successfully")
                .result(courtMapper.toResponse(createdCourt))
                .build();
    }

    @PutMapping("/{courtId}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ApiResponse<CourtResponse> updateCourt(
            @PathVariable Long courtId,
            @ModelAttribute CourtRequest request,
            @RequestParam(value = "images", required = false) List<MultipartFile> images) {
        Court courtDetails = courtMapper.toEntity(request);
        Court updatedCourt = courtService.updateCourt(courtId, courtDetails, images);
        
        return ApiResponse.<CourtResponse>builder()
                .code(0)
                .message("Court updated successfully")
                .result(courtMapper.toResponse(updatedCourt))
                .build();
    }

    @DeleteMapping("/{courtId}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ApiResponse<Void> deleteCourt(@PathVariable Long courtId) {
        courtService.deleteCourt(courtId);
        return ApiResponse.<Void>builder()
                .code(0)
                .message("Court deleted successfully")
                .build();
    }

    @PatchMapping("/{courtId}/toggle")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ApiResponse<CourtResponse> toggleCourtActive(@PathVariable Long courtId) {
        Court court = courtService.toggleActive(courtId);
        String status = court.getIsActive() ? "activated" : "deactivated";
        
        return ApiResponse.<CourtResponse>builder()
                .code(0)
                .message("Court " + status + " successfully")
                .result(courtMapper.toResponse(court))
                .build();
    }

    @GetMapping("/admin/stats")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ApiResponse<Map<String, Long>> getCourtStats() {
        Map<String, Long> stats = courtService.getCourtStats();
        return ApiResponse.<Map<String, Long>>builder()
                .code(0)
                .message("Court stats retrieved")
                .result(stats)
                .build();
    }
}

