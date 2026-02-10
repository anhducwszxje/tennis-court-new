package com.group5.TennisCourtManagementSystem.DTO.mapper;

import com.group5.TennisCourtManagementSystem.DTO.request.PermissionRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.PermissionResponse;
import com.group5.TennisCourtManagementSystem.entity.Permission;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PermissionMapper {
    Permission toPermission(PermissionRequest request);

    PermissionResponse toPermissionResponse(Permission permission);
}