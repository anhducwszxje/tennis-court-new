package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.NotificationResponse;

import java.util.List;

public interface NotificationService {
    NotificationResponse sendNotification(NotificationRequest request);

    List<NotificationResponse> getUserNotifications(Long userId);

    NotificationResponse markAsRead(Long id, Long userId);

    void markAllAsRead(Long userId);

    long getUnreadCount(Long userId);
}
