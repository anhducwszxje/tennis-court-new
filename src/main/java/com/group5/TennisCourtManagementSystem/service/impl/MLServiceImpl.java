package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.service.MLService;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class MLServiceImpl implements MLService {
    private final String PYTHON_SERVICE_URL = "http://localhost:5000/api/recommendations/courts?userId=";
    private final RestTemplate restTemplate = new RestTemplate();

    public List<Integer> getRecommendedCourtIds(Long userId) {
        try {
            // Gọi API Flask
            Map<String, Object> response = restTemplate.getForObject(PYTHON_SERVICE_URL + userId, Map.class);

            if (response != null && response.containsKey("recommendedCourtIds")) {
                return (List<Integer>) response.get("recommendedCourtIds");
            }
        } catch (Exception e) {
            System.err.println("Lỗi kết nối AI Service: " + e.getMessage());
        }

        // Trả về danh sách mặc định nếu AI lỗi (Fail-safe)
        return List.of(1, 2, 3);
    }
}
