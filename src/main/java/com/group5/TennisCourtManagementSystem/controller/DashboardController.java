package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.DashboardResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;
import com.group5.TennisCourtManagementSystem.service.DashboardService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
public class DashboardController {

    DashboardService dashboardService;

    @GetMapping("/stats")
    public ApiResponse<DashboardResponse> getStats(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ){
        return ApiResponse.<DashboardResponse>builder()
                .code(1000)
                .result(dashboardService.getDashboardStats(from, to))
                .build();
    }

    @GetMapping("/recent-bookings")
    public ApiResponse<List<BookingResponse>> getRecentBookings() {
        return ApiResponse.<List<BookingResponse>>builder()
                .code(1000)
                .result(dashboardService.getRecentBookings())
                .build();
    }

    @GetMapping("/recent-reviews")
    public ApiResponse<List<ReviewResponse>> getRecentReviews() {
        return ApiResponse.<List<ReviewResponse>>builder()
                .code(1000)
                .result(dashboardService.getRecentReviews())
                .build();
    }

    @GetMapping("/revenue-chart")
    public ApiResponse<Map<String, Double>> getRevenueChart(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false, defaultValue = "DAY") String period
    ) {
        return ApiResponse.<Map<String, Double>>builder()
                .code(1000)
                .result(dashboardService.getRevenueChart(from, to, period))
                .build();
    }

    @GetMapping("/top-court")
    public ApiResponse<String> getTopCourt(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ApiResponse.<String>builder()
                .code(1000)
                .result(dashboardService.getTopCourt(from, to))
                .build();
    }
}
