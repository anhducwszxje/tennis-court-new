package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.NotificationResponse;
import com.group5.TennisCourtManagementSystem.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getUserNotifications(@AuthenticationPrincipal Jwt jwt) {
        Long userId = requireAuthenticatedUserId(jwt);
        List<NotificationResponse> notifications = notificationService.getUserNotifications(userId);

        return ResponseEntity.ok(ApiResponse.<List<NotificationResponse>>builder()
                .code(1000)
                .message("Get notifications success")
                .result(notifications)
                .build());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<NotificationResponse>> markAsRead(@PathVariable Long id,
                                                                         @AuthenticationPrincipal Jwt jwt) {
        Long userId = requireAuthenticatedUserId(jwt);
        NotificationResponse response = notificationService.markAsRead(id, userId);

        return ResponseEntity.ok(ApiResponse.<NotificationResponse>builder()
                .code(1000)
                .message("Notification marked as read")
                .result(response)
                .build());
    }

    @PutMapping("/me/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(@AuthenticationPrincipal Jwt jwt) {
        Long userId = requireAuthenticatedUserId(jwt);
        notificationService.markAllAsRead(userId);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .code(1000)
                .message("All notifications marked as read")
                .build());
    }

    @GetMapping("/me/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(@AuthenticationPrincipal Jwt jwt) {
        Long userId = requireAuthenticatedUserId(jwt);
        long unreadCount = notificationService.getUnreadCount(userId);

        return ResponseEntity.ok(ApiResponse.<Long>builder()
                .code(1000)
                .message("Get unread count success")
                .result(unreadCount)
                .build());
    }

    private Long requireAuthenticatedUserId(Jwt jwt) {
        if (jwt == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        Object claim = jwt.getClaims().get("userId");
        if (claim instanceof Number number) {
            return number.longValue();
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing userId claim");
    }
}
