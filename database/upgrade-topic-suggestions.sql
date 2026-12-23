USE eduprojecthub;

CREATE TABLE IF NOT EXISTS topic_suggestions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    project_round_id BIGINT UNSIGNED NOT NULL,
    group_id BIGINT UNSIGNED NOT NULL,
    suggested_by BIGINT UNSIGNED NOT NULL,
    topic_code VARCHAR(30) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    status ENUM('pending', 'accepted', 'rejected') NOT NULL DEFAULT 'pending',
    review_note VARCHAR(1000) NULL,
    reviewed_by BIGINT UNSIGNED NULL,
    created_topic_id BIGINT UNSIGNED NULL,
    reviewed_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_topic_suggestions_round_status (project_round_id, status, created_at),
    KEY idx_topic_suggestions_group_status (group_id, status),
    CONSTRAINT fk_topic_suggestions_round FOREIGN KEY (project_round_id) REFERENCES project_rounds(id) ON DELETE CASCADE,
    CONSTRAINT fk_topic_suggestions_group FOREIGN KEY (group_id) REFERENCES student_groups(id) ON DELETE CASCADE,
    CONSTRAINT fk_topic_suggestions_user FOREIGN KEY (suggested_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_topic_suggestions_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_topic_suggestions_topic FOREIGN KEY (created_topic_id) REFERENCES project_topics(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
