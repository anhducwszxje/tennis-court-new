package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.DashboardResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface DashboardService {
    DashboardResponse getDashboardStats(LocalDate start, LocalDate end);
    
    List<BookingResponse> getRecentBookings();
    
    List<ReviewResponse> getRecentReviews();
    
    Map<String, Double> getRevenueChart(LocalDate start, LocalDate end, String period);
    
    String getTopCourt(LocalDate start, LocalDate end);
}
