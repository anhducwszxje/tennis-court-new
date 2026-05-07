package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.UserCreateRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.UserUpdateRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.UserResponse;
import com.group5.TennisCourtManagementSystem.service.UserService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class UserController {
    UserService userService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ApiResponse<UserResponse> createUser(@RequestBody @Valid UserCreateRequest request) {
        UserResponse result = userService.createUser(request);
        return ApiResponse.<UserResponse>builder()
                .code(0)
                .message("User created successfully")
                .result(result)
                .build();
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')") // ROLE_ADMIN or ROLE_STAFF
    public ApiResponse<List<UserResponse>> getUsers() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();

        log.info("Username: {}", authentication.getName());
        authentication.getAuthorities().forEach(grantedAuthority -> log.info(grantedAuthority.getAuthority()));

        List<UserResponse> result = userService.getUsers();

        return ApiResponse.<List<UserResponse>>builder()
                .code(0)
                .message("Users retrieved successfully")
                .result(result)
                .build();
    }

    @GetMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ApiResponse<UserResponse> getUser(@PathVariable("userId") Long userId) {
        UserResponse result = userService.getUserById(userId);

        return ApiResponse.<UserResponse>builder()
                .code(0)
                .message("User retrieved successfully")
                .result(result)
                .build();
    }

    @GetMapping("/myInfo")
    public ApiResponse<UserResponse> getMyInfo() {
        UserResponse result = userService.getMyInfo();

        return ApiResponse.<UserResponse>builder()
                .code(0)
                .message("Thông tin user hiện tại lấy thành công")
                .result(result)
                .build();
    }

    @PutMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF') or #userId == principal.claims['userId']")
    public ApiResponse<UserResponse> updateUser(
            @PathVariable Long userId,
            @RequestBody @Valid UserUpdateRequest request) {
        UserResponse result = userService.updateUser(userId, request);

        return ApiResponse.<UserResponse>builder()
                .code(0)
                .message("User updated thành công")
                .result(result)
                .build();
    }

    @DeleteMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteUser(@PathVariable Long userId) {
        userService.deleteUser(userId);

        return ApiResponse.<Void>builder()
                .code(0)
                .message("User deleted thành công")
                .build();
    }
}
