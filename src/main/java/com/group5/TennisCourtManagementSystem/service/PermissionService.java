package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.PermissionRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.PermissionResponse;

import java.util.List;

public interface PermissionService {
    PermissionResponse createPermission(PermissionRequest request);
    List<PermissionResponse> getPermissions();
    void deletePermission(String name);
}
