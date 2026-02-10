package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.mapper.PermissionMapper;
import com.group5.TennisCourtManagementSystem.DTO.request.PermissionRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.PermissionResponse;
import com.group5.TennisCourtManagementSystem.entity.Permission;
import com.group5.TennisCourtManagementSystem.repository.PermissionRepository;
import com.group5.TennisCourtManagementSystem.service.PermissionService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@FieldDefaults(level = AccessLevel.PRIVATE,makeFinal=true)
@RequiredArgsConstructor
public class PermissionServiceImpl implements PermissionService {
    PermissionRepository permissionRepository;
    PermissionMapper permissionMapper;

    public PermissionResponse createPermission(PermissionRequest request) {
        Permission permission = permissionMapper.toPermission(request);
        permissionRepository.save(permission);
        return permissionMapper.toPermissionResponse(permission);
    }

    public List<PermissionResponse> getPermissions(){
        List<Permission> permissions = permissionRepository.findAll();
        return permissions.stream().map(permissionMapper::toPermissionResponse).toList();
    }

    public void deletePermission(String name){
        permissionRepository.deleteById(name);
    }
}
