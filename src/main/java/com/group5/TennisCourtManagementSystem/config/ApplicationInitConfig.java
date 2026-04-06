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

import java.util.HashSet;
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
        log.info("Application initialization completed");
    }

    private Role ensureRole(RoleRepository roleRepository, String name, String description) {
        return roleRepository.findById(name)
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name(name)
                        .description(description)
                        .build()));
    }
}
