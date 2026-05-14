package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.mapper.UserMapper;
import com.group5.TennisCourtManagementSystem.DTO.request.UserCreateRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.UserUpdateRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.UserResponse;
import com.group5.TennisCourtManagementSystem.entity.Role;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.RoleRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.UserService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class UserServiceImpl implements UserService {
    UserRepository userRepository;
    UserMapper userMapper;
    RoleRepository roleRepository;
    PasswordEncoder passwordEncoder;

    public List<UserResponse> getUsers() {
        var users = userRepository.findAll();
        return users.stream().map(x -> userMapper.toUserResponse(x)).toList();
    }

    public UserResponse getUserById(Long id) {
        var user = userRepository.findById(id).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        return userMapper.toUserResponse(user);
    }

    public UserResponse createUser(UserCreateRequest request) {
        log.info("UserServiceImpl : createUser");
        User user = userMapper.toUser(request);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        Role defaultUserRole = roleRepository.findById("USER")
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_REQUEST, "Default role USER is not configured"));
        Set<Role> roles = new HashSet<>();

        boolean isAdmin = false;
        boolean isStaff = false;
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            isStaff = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_STAFF"));
        }

        if (request.getRoles() != null && !request.getRoles().isEmpty()) {
            if (isAdmin) {
                var requestedRoles = roleRepository.findAllById(request.getRoles());
                if (!requestedRoles.isEmpty()) {
                    roles.addAll(requestedRoles);
                } else {
                    roles.add(defaultUserRole);
                }
            } else if (isStaff) {
                // Staff only creates USER
                roles.add(defaultUserRole);
            } else {
                roles.add(defaultUserRole);
            }
        } else {
            roles.add(defaultUserRole);
        }

        user.setRoles(roles);
        user.setRole(resolveLegacyRoleFromRoles(roles, user.getRole()));

        user = userRepository.save(user);
        return userMapper.toUserResponse(user);
    }

    public UserResponse updateUser(Long userID, UserUpdateRequest request) {
        log.info("UserServiceImpl : updateUser");
        User user = userRepository.findById(userID).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        var auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = false;
        boolean isStaff = false;
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            isStaff = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_STAFF"));
        }

        // Cấm nhân viên STAFF thay đổi thông tin của quản trị viên ADMIN hoặc nhân viên
        // STAFF khác
        if (isStaff && !isAdmin) {
            boolean isUpdatingAdminOrStaff = user.getRoles().stream()
                    .anyMatch(r -> r.getName().equals("ADMIN") || r.getName().equals("STAFF"));
            if (isUpdatingAdminOrStaff && !auth.getName().equals(user.getUsername())) {
                throw new AppException(ErrorCode.UNAUTHORIZED);
            }
        }

        // Kiểm tra nếu user đăng nhập bằng OAuth (Google, Facebook, etc.)
        if (user.getProvider() != null && !user.getProvider().isEmpty()) {
            // Không cho phép đổi mật khẩu cho tài khoản OAuth
            if (request.getPassword() != null && !request.getPassword().isEmpty()) {
                throw new AppException(ErrorCode.INVALID_REQUEST, "Tài khoản đăng nhập bằng " + user.getProvider() + " không thể đổi mật khẩu");
            }
        } else {
            // Kiểm tra mật khẩu hiện tại khi đổi mật khẩu
            if (request.getPassword() != null && !request.getPassword().isEmpty()) {
                if (request.getCurrentPassword() == null || request.getCurrentPassword().isEmpty()) {
                    throw new AppException(ErrorCode.INVALID_REQUEST, "Vui lòng nhập mật khẩu hiện tại");
                }
                
                // Xác thực mật khẩu hiện tại
                if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                    throw new AppException(ErrorCode.INVALID_REQUEST, "Mật khẩu hiện tại không chính xác");
                }

                if (passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                    throw new AppException(ErrorCode.INVALID_REQUEST, "Mật khẩu mới không được trùng với mật khẩu cũ");
                }
            }
        }

        userMapper.updateUser(user, request);

        // Chỉ ADMIN mới cho phép thay đổi quyền hạn được chỉ định, các cấp độ khác
        // không có quyền đổi Role của bất kz tài khoản nào.
        if (isAdmin) {
            if (request.getRoles() != null && !request.getRoles().isEmpty()) {
                var roles = roleRepository.findAllById(request.getRoles());
                user.setRoles(new HashSet<>(roles));
            }
        }

        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        user.setRole(resolveLegacyRoleFromRoles(user.getRoles(), user.getRole()));

        user = userRepository.save(user);
        return userMapper.toUserResponse(user);
    }

    @Override
    public void deleteUser(Long id) {
        log.info("UserServiceImpl : deleteUser");
        if (!userRepository.existsById(id)) {
            throw new AppException(ErrorCode.USER_NOT_FOUND);
        }
        userRepository.deleteById(id);
    }

    @Override
    public UserResponse getMyInfo() {
        log.info("UserServiceImpl : getMyInfo");
        var context = SecurityContextHolder.getContext();
        String username = context.getAuthentication().getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        return userMapper.toUserResponse(user);
    }

    private String resolveLegacyRoleFromRoles(Set<Role> roles, String fallbackRole) {
        if (roles != null && !roles.isEmpty()) {
            boolean hasAdmin = roles.stream().anyMatch(role -> "ADMIN".equalsIgnoreCase(role.getName()));
            if (hasAdmin) {
                return "ADMIN";
            }

            boolean hasStaff = roles.stream().anyMatch(role -> "STAFF".equalsIgnoreCase(role.getName()));
            if (hasStaff) {
                return "STAFF";
            }

            boolean hasUser = roles.stream().anyMatch(role -> "USER".equalsIgnoreCase(role.getName()));
            if (hasUser) {
                return "USER";
            }

            return roles.stream()
                    .map(Role::getName)
                    .filter(name -> name != null && !name.isBlank())
                    .map(name -> name.trim().toUpperCase(Locale.ROOT))
                    .findFirst()
                    .orElse("USER");
        }

        if (fallbackRole == null || fallbackRole.isBlank()) {
            return "USER";
        }

        return fallbackRole.trim().toUpperCase(Locale.ROOT);
    }

}
