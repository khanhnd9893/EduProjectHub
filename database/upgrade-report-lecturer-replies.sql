-- Preserve existing student replies while allowing the feedback author to reply.
USE eduprojecthub;

ALTER TABLE report_feedback_replies MODIFY student_user_id BIGINT UNSIGNED NULL;

SET @has_lecturer = (
    SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'report_feedback_replies'
      AND column_name = 'lecturer_user_id'
);
SET @ddl = IF(
    @has_lecturer = 0,
    'ALTER TABLE report_feedback_replies ADD COLUMN lecturer_user_id BIGINT UNSIGNED NULL AFTER student_user_id',
    'SELECT 1'
);
PREPARE migration_statement FROM @ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @has_lecturer_fk = (
    SELECT COUNT(*) FROM information_schema.key_column_usage
    WHERE table_schema = DATABASE() AND table_name = 'report_feedback_replies'
      AND column_name = 'lecturer_user_id' AND referenced_table_name = 'users'
);
SET @ddl = IF(
    @has_lecturer_fk = 0,
    'ALTER TABLE report_feedback_replies ADD CONSTRAINT fk_report_feedback_replies_lecturer FOREIGN KEY (lecturer_user_id) REFERENCES users(id) ON DELETE RESTRICT',
    'SELECT 1'
);
PREPARE migration_statement FROM @ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;
