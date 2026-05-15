package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.service.MLService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Map;

@Service
public class MLServiceImpl implements MLService {
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ml.service-url}")
    private String pythonServiceUrl;

    public List<Integer> getRecommendedCourtIds(Long userId) {
        try {
            String url = UriComponentsBuilder.fromUriString(pythonServiceUrl)
                    .queryParam("userId", userId)
                    .build()
                    .toUriString();
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);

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
