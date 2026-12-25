package com.estate;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(0)
public class ProjectSchemaMigration implements ApplicationRunner {
    private final JdbcTemplate jdbc;

    public ProjectSchemaMigration(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Override
    public void run(ApplicationArguments args) {
        Integer currentLength = jdbc.queryForObject(
                "SELECT CHARACTER_MAXIMUM_LENGTH FROM information_schema.columns " +
                "WHERE table_schema = DATABASE() AND table_name = 'project' AND column_name = 'amenities'",
                Integer.class);
        if (currentLength != null && currentLength < 2000) {
            jdbc.execute("ALTER TABLE project MODIFY COLUMN amenities VARCHAR(2000) NULL");
        }
    }
}
