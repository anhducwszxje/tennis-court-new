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
import java.util.Set;

@Configuration
@Slf4j
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ApplicationInitConfig {
    private static final String ROLE_USER = "USER";
    private static final String ROLE_ADMIN = "ADMIN";
    private static final String ROLE_STAFF = "STAFF";
    private static final String ADMIN_USERNAME = "admin";
    private static final String ADMIN_DEFAULT_PASSWORD = "admin123456789";

    PasswordEncoder passwordEncoder;

    @Bean
    ApplicationRunner applicationRunner(UserRepository userRepository, RoleRepository roleRepository) {
        return args -> initializeData(userRepository, roleRepository);
    }

    @Transactional
    public void initializeData(UserRepository userRepository, RoleRepository roleRepository) {
        ensureRole(roleRepository, ROLE_USER, "Người dùng thông thường");
        Role roleAdmin = ensureRole(roleRepository, ROLE_ADMIN, "ADMIN full quyền");
        ensureRole(roleRepository, ROLE_STAFF, "Nhân viên");

        ensureAdminUser(userRepository, roleAdmin);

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

    private void ensureAdminUser(UserRepository userRepository, Role roleAdmin) {
        userRepository.findByUsername(ADMIN_USERNAME)
                .ifPresentOrElse(
                        admin -> synchronizeAdminUser(userRepository, admin, roleAdmin),
                        () -> createDefaultAdmin(userRepository, roleAdmin));
    }

    private void createDefaultAdmin(UserRepository userRepository, Role roleAdmin) {
        User user = User.builder()
                .username(ADMIN_USERNAME)
                .password(passwordEncoder.encode(ADMIN_DEFAULT_PASSWORD))
                .email("admin@gmail.com")
                .role(ROLE_ADMIN)
                .roles(new HashSet<>(Set.of(roleAdmin)))
                .build();
        userRepository.save(user);
        log.warn("Admin user has been created with default username and password : {}", ADMIN_DEFAULT_PASSWORD);
    }

    private void synchronizeAdminUser(UserRepository userRepository, User admin, Role roleAdmin) {
        boolean updated = false;
        if (!ROLE_ADMIN.equals(admin.getRole())) {
            admin.setRole(ROLE_ADMIN);
            updated = true;
        }

        var roles = admin.getRoles() == null ? new HashSet<Role>() : new HashSet<>(admin.getRoles());

        if (roles.stream().noneMatch(role -> ROLE_ADMIN.equals(role.getName()))) {
            roles.add(roleAdmin);
            admin.setRoles(roles);
            updated = true;
        }

        if (updated) {
            userRepository.save(admin);
            log.info("Existing admin user has been synchronized with ADMIN role");
        }
    }

    private int synchronizeLegacyRoleColumn(UserRepository userRepository) {
        var users = userRepository.findAll();
        var usersToUpdate = new ArrayList<User>();

        for (User user : users) {
            if (setRoleIfDifferent(user, resolveLegacyRole(user))) {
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
            for (String roleName : Set.of(ROLE_ADMIN, ROLE_STAFF, ROLE_USER)) {
                if (hasRoleIgnoreCase(roles, roleName)) {
                    return roleName;
                }
            }

            return roles.stream()
                    .map(Role::getName)
                    .filter(name -> name != null && !name.isBlank())
                    .map(name -> name.trim().toUpperCase(Locale.ROOT))
                    .findFirst()
                    .orElse(ROLE_USER);
        }

        return normalizeRole(user.getRole());
    }

    private boolean setRoleIfDifferent(User user, String role) {
        String currentRole = user.getRole() == null ? null : normalizeRole(user.getRole());
        if (role.equals(currentRole)) {
            return false;
        }
        user.setRole(role);
        return true;
    }

    private boolean hasRoleIgnoreCase(Set<Role> roles, String roleName) {
        return roles.stream().anyMatch(role -> roleName.equalsIgnoreCase(role.getName()));
    }

    private String normalizeRole(String role) {
        return role == null || role.isBlank() ? ROLE_USER : role.trim().toUpperCase(Locale.ROOT);
    }
}
