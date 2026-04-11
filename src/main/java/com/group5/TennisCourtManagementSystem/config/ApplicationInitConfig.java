package com.group5.TennisCourtManagementSystem.config;

import com.group5.TennisCourtManagementSystem.entity.Role;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.repository.RoleRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.Locale;
import java.util.Optional;

@Configuration
@Slf4j
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ApplicationInitConfig {

    PasswordEncoder passwordEncoder;

    @Bean
    ApplicationRunner applicationRunner(UserRepository userRepository, RoleRepository roleRepository) {
        return args -> initializeData(userRepository, roleRepository);
    }

    @Transactional
    public void initializeData(UserRepository userRepository, RoleRepository roleRepository) {
        ensureRole(roleRepository, "USER", "Người dùng thông thường");
        Role roleAdmin = ensureRole(roleRepository, "ADMIN", "ADMIN full quyền");
        ensureRole(roleRepository, "STAFF", "Nhân viên");

        Optional<User> existingAdmin = userRepository.findByUsername("admin");
        if (existingAdmin.isEmpty()) {
            var roles = new HashSet<Role>();
            roles.add(roleAdmin);

            User user = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123456789"))
                    .email("admin@gmail.com")
                    .role("ADMIN")
                    .roles(roles)
                    .build();
            userRepository.save(user);
            log.warn("Admin user has been created with default username and password : admin123456789");
        } else {
            User admin = existingAdmin.get();
            boolean updated = false;
            if (!"ADMIN".equals(admin.getRole())) {
                admin.setRole("ADMIN");
                updated = true;
            }
            var roles = admin.getRoles() == null ? new HashSet<Role>() : new HashSet<>(admin.getRoles());
            boolean hasAdminRole = roles.stream().anyMatch(role -> "ADMIN".equals(role.getName()));
            if (!hasAdminRole) {
                roles.add(roleAdmin);
                admin.setRoles(roles);
                updated = true;
            }
            if (updated) {
                userRepository.save(admin);
                log.info("Existing admin user has been synchronized with ADMIN role");
            }
        }

        int synchronizedUsers = synchronizeLegacyRoleColumn(userRepository);
        if (synchronizedUsers > 0) {
            log.info("Synchronized legacy users.role column for {} user(s)", synchronizedUsers);
        }

        log.info("Application initialization completed");
    }

    private Role ensureRole(RoleRepository roleRepository, String name, String description) {
        return roleRepository.findById(name)
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name(name)
                        .description(description)
                        .build()));
    }

    private int synchronizeLegacyRoleColumn(UserRepository userRepository) {
        var users = userRepository.findAll();
        var usersToUpdate = new ArrayList<User>();

        for (User user : users) {
            String resolvedRole = resolveLegacyRole(user);
            String currentRole = user.getRole() == null
                    ? null
                    : user.getRole().trim().toUpperCase(Locale.ROOT);

            if (currentRole == null || !currentRole.equals(resolvedRole)) {
                user.setRole(resolvedRole);
                usersToUpdate.add(user);
            }
        }

        if (!usersToUpdate.isEmpty()) {
            userRepository.saveAll(usersToUpdate);
        }

        return usersToUpdate.size();
    }

    private String resolveLegacyRole(User user) {
        var roles = user.getRoles();
        if (roles != null && !roles.isEmpty()) {
            boolean hasAdminRole = roles.stream().anyMatch(role -> "ADMIN".equalsIgnoreCase(role.getName()));
            if (hasAdminRole) {
                return "ADMIN";
            }

            boolean hasStaffRole = roles.stream().anyMatch(role -> "STAFF".equalsIgnoreCase(role.getName()));
            if (hasStaffRole) {
                return "STAFF";
            }

            boolean hasUserRole = roles.stream().anyMatch(role -> "USER".equalsIgnoreCase(role.getName()));
            if (hasUserRole) {
                return "USER";
            }

            return roles.stream()
                    .map(Role::getName)
                    .filter(name -> name != null && !name.isBlank())
                    .map(name -> name.trim().toUpperCase(Locale.ROOT))
                    .findFirst()
                    .orElse("USER");
        }

        String currentRole = user.getRole();
        if (currentRole == null || currentRole.isBlank()) {
            return "USER";
        }

        return currentRole.trim().toUpperCase(Locale.ROOT);
    }
}