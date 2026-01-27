package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.UserCreateRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.UserUpdateRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.UserResponse;

import java.util.List;

public interface UserService {
    List<UserResponse> getUsers();

    UserResponse getUserById(Long id);

    UserResponse createUser(UserCreateRequest request);

    UserResponse updateUser(Long userID, UserUpdateRequest request);

    void deleteUser(Long id);

    UserResponse getMyInfo();
}
