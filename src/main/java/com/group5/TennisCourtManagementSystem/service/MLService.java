package com.group5.TennisCourtManagementSystem.service;

import java.util.List;

public interface MLService {
    List<Integer> getRecommendedCourtIds(Long userId);
}
