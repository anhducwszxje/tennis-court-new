package com.group5.TennisCourtManagementSystem.config;

import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Component
@Order(0)
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PasswordResetTokenSchemaMigrator implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetTokenSchemaMigrator.class);

    DataSource dataSource;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        try (Connection connection = dataSource.getConnection()) {
            if (!tableExists(connection, "password_reset_tokens")) {
                log.info("password_reset_tokens table does not exist yet; skipping schema migration.");
                return;
            }

            Set<String> existingColumns = loadColumns(connection, "password_reset_tokens");
            List<String> alterStatements = new ArrayList<>();

            addColumnIfMissing(existingColumns, alterStatements, "token", "ADD COLUMN token VARCHAR(255) NOT NULL DEFAULT ''");
            addColumnIfMissing(existingColumns, alterStatements, "used", "ADD COLUMN used BIT(1) NOT NULL DEFAULT b'0'");
            addColumnIfMissing(existingColumns, alterStatements, "last_sent_at", "ADD COLUMN last_sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP");
            addColumnIfMissing(existingColumns, alterStatements, "verified_at", "ADD COLUMN verified_at DATETIME NULL");
            addColumnIfMissing(existingColumns, alterStatements, "resend_count", "ADD COLUMN resend_count INT NOT NULL DEFAULT 0");
            addColumnIfMissing(existingColumns, alterStatements, "verify_attempts", "ADD COLUMN verify_attempts INT NOT NULL DEFAULT 0");

            if (alterStatements.isEmpty()) {
                log.info("password_reset_tokens schema is already up to date.");
                return;
            }

            String alterSql = "ALTER TABLE password_reset_tokens " + String.join(", ", alterStatements);
            try (var statement = connection.createStatement()) {
                statement.executeUpdate(alterSql);
            }

            log.info("Migrated password_reset_tokens schema with {} missing column(s).", alterStatements.size());
        } catch (SQLException exception) {
            throw new IllegalStateException("Failed to migrate password_reset_tokens schema", exception);
        }
    }

    private boolean tableExists(Connection connection, String tableName) throws SQLException {
        DatabaseMetaData metadata = connection.getMetaData();
        try (var tables = metadata.getTables(connection.getCatalog(), null, tableName, new String[]{"TABLE"})) {
            return tables.next();
        }
    }

    private Set<String> loadColumns(Connection connection, String tableName) throws SQLException {
        DatabaseMetaData metadata = connection.getMetaData();
        Set<String> columns = new HashSet<>();

        try (var resultSet = metadata.getColumns(connection.getCatalog(), null, tableName, null)) {
            while (resultSet.next()) {
                String columnName = resultSet.getString("COLUMN_NAME");
                if (columnName != null) {
                    columns.add(columnName.toLowerCase(Locale.ROOT));
                }
            }
        }

        return columns;
    }

    private void addColumnIfMissing(Set<String> existingColumns, List<String> alterStatements, String columnName, String alterClause) {
        if (!existingColumns.contains(columnName.toLowerCase(Locale.ROOT))) {
            alterStatements.add(alterClause);
        }
    }
}