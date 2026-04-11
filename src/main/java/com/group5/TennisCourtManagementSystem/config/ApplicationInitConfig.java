package com.group5.TennisCourtManagementSystem.config;

import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@Slf4j
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ApplicationInitConfig {

    PasswordEncoder passwordEncoder;

    @Bean
    ApplicationRunner applicationRunner(JdbcTemplate jdbcTemplate) {
        return args -> {
            repairUsersRolesTable(jdbcTemplate);
            initializeData(jdbcTemplate);
        };
    }

    private void repairUsersRolesTable(JdbcTemplate jdbcTemplate) {
        Boolean needsRepair = jdbcTemplate.queryForObject(
                """
                        SELECT EXISTS(
                            SELECT 1
                            FROM information_schema.columns
                            WHERE table_schema = DATABASE()
                              AND table_name = 'users_roles'
                              AND column_name = 'user_user_id'
                        )
                        """,
                Boolean.class
        );

        if (!Boolean.TRUE.equals(needsRepair)) {
            return;
        }

        log.warn("Repairing stale users_roles table from previous schema version");
        jdbcTemplate.execute("DROP TABLE IF EXISTS users_roles_backup");
        jdbcTemplate.execute("""
                CREATE TABLE users_roles_backup AS
                SELECT user_user_id AS user_id,
                       roles_name AS role_name
                FROM users_roles
                """);
        jdbcTemplate.execute("DROP TABLE users_roles");
        jdbcTemplate.execute("""
                CREATE TABLE users_roles (
                    user_id BIGINT NOT NULL,
                    role_name VARCHAR(50) NOT NULL,
                    PRIMARY KEY (user_id, role_name),
                    FOREIGN KEY (user_id) REFERENCES users(user_id),
                    FOREIGN KEY (role_name) REFERENCES roles(name)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """);
        jdbcTemplate.execute("""
                INSERT INTO users_roles (user_id, role_name)
                SELECT user_id, role_name
                FROM users_roles_backup
                """);
        jdbcTemplate.execute("DROP TABLE users_roles_backup");
    }

        public void initializeData(JdbcTemplate jdbcTemplate) {
        ensureRole(jdbcTemplate, "USER", "Người dùng thông thường");
        ensureRole(jdbcTemplate, "ADMIN", "ADMIN full quyền");
        ensureRole(jdbcTemplate, "STAFF", "Nhân viên");

        Integer adminCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM users WHERE username = ?",
            Integer.class,
            "admin"
        );

        if (adminCount == null || adminCount == 0) {
            jdbcTemplate.update(
                "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)",
                "admin",
                "admin@gmail.com",
                passwordEncoder.encode("admin123456789"),
                "ADMIN"
            );
            jdbcTemplate.update(
                "INSERT IGNORE INTO users_roles (user_id, role_name) " +
                    "SELECT user_id, ? FROM users WHERE username = ?",
                "ADMIN",
                "admin"
            );
            log.warn("Admin user has been created with default username and password : admin123456789");
        } else {
            jdbcTemplate.update(
                "UPDATE users SET role = ? WHERE username = ? AND role <> ?",
                "ADMIN",
                "admin",
                "ADMIN"
            );
            jdbcTemplate.update(
                "INSERT IGNORE INTO users_roles (user_id, role_name) " +
                    "SELECT user_id, ? FROM users WHERE username = ?",
                "ADMIN",
                "admin"
            );
            log.info("Existing admin user has been synchronized with ADMIN role");
        }
        log.info("Application initialization completed");
    }

        private void ensureRole(JdbcTemplate jdbcTemplate, String name, String description) {
        Integer roleCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM roles WHERE name = ?",
            Integer.class,
            name
        );

        if (roleCount != null && roleCount > 0) {
            jdbcTemplate.update(
                "UPDATE roles SET description = ? WHERE name = ?",
                description,
                name
            );
            return;
        }

        jdbcTemplate.update(
            "INSERT INTO roles (name, description) VALUES (?, ?)",
            name,
            description
        );
    }
}
