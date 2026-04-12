package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.CourtRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.MLService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/courts")
@CrossOrigin(origins = "*")
public class RecommendationController {

    @Autowired
    private MLService mlService;

    @Autowired
    private CourtRepository courtRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/recommendations")
    public ResponseEntity<List<Court>> getRecommendations(@AuthenticationPrincipal Jwt jwt) {
        String username = jwt.getSubject();
        Long userId = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND))
                .getUserID();

        List<Integer> recommendedIds = mlService.getRecommendedCourtIds(userId);

        if (recommendedIds == null || recommendedIds.isEmpty()) {
            return ResponseEntity.ok(courtRepository.findAll());
        }

        List<Long> ids = recommendedIds.stream()
                .map(Long::valueOf)
                .collect(Collectors.toList());


        List<Court> recommendedCourts = courtRepository.findAllById(ids);

        return ResponseEntity.ok(recommendedCourts);
    }
}
