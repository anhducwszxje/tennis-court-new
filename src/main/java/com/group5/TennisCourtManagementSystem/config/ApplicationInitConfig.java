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

import java.util.HashSet;

@Configuration
@Slf4j
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ApplicationInitConfig {

    PasswordEncoder passwordEncoder;

    @Bean
    ApplicationRunner applicationRunner(UserRepository userRepository, RoleRepository roleRepository) {
        return args -> {
            if (userRepository.findByUsername("admin").isEmpty()) {
                Role roleUser = roleRepository.save(Role.builder()
                        .name("USER")
                        .description("Người dùng thông thường")
                        .build());

                Role roleAdmin = roleRepository.save(Role.builder()
                        .name("ADMIN")
                        .description("ADMIN full quyền")
                        .build());

                Role roleStaff = roleRepository.save(Role.builder()
                        .name("STAFF")
                        .description("Nhân viên")
                        .build());

                var roles = new HashSet<Role>();
                roles.add(roleAdmin);

                User user = User.builder()
                        .username("admin")
                        .password(passwordEncoder.encode("admin123456789"))
                        .email("admin@gmail.com")
                        .roles(roles)
                        .build();
                userRepository.save(user);
                log.warn("Admin user has been created with default username and password : admin123456789");
            }
            log.info("Application initialization completed");
        };
    }
}
