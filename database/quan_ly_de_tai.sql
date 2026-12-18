-- ========================================================
-- Module M4: Quản lý đề tài & Đăng ký đề tài (FR03)
-- Bảng: project_topics & topic_registrations
-- ========================================================

USE eduprojecthub;

CREATE TABLE IF NOT EXISTS project_topics (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    project_round_id BIGINT UNSIGNED NOT NULL,
    topic_code VARCHAR(30) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    supervisor_user_id BIGINT UNSIGNED NULL,
    max_groups SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    status ENUM('draft', 'open', 'closed', 'deleted') NOT NULL DEFAULT 'draft',
    created_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_project_topics_round_code (project_round_id, topic_code),
    KEY idx_project_topics_round_status (project_round_id, status),
    CONSTRAINT fk_project_topics_round FOREIGN KEY (project_round_id) REFERENCES project_rounds(id) ON DELETE CASCADE,
    CONSTRAINT fk_project_topics_supervisor FOREIGN KEY (supervisor_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_project_topics_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_project_topics_max_groups CHECK (max_groups >= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS topic_registrations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    topic_id BIGINT UNSIGNED NOT NULL,
    group_id BIGINT UNSIGNED NOT NULL,
    registered_by BIGINT UNSIGNED NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
    note VARCHAR(1000) NULL,
    reviewed_by BIGINT UNSIGNED NULL,
    reviewed_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_topic_registrations_topic_status (topic_id, status),
    KEY idx_topic_registrations_group_status (group_id, status),
    CONSTRAINT fk_topic_registrations_topic FOREIGN KEY (topic_id) REFERENCES project_topics(id) ON DELETE CASCADE,
    CONSTRAINT fk_topic_registrations_group FOREIGN KEY (group_id) REFERENCES student_groups(id) ON DELETE CASCADE,
    CONSTRAINT fk_topic_registrations_user FOREIGN KEY (registered_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_topic_registrations_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT NULL,
    entity_type VARCHAR(50) NULL,
    entity_id BIGINT UNSIGNED NULL,
    actor_user_id BIGINT UNSIGNED NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_notifications_user_read_created (user_id, is_read, created_at),
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_notifications_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELIMITER $$

DROP TRIGGER IF EXISTS trg_tasks_notify_insert$$
CREATE TRIGGER trg_tasks_notify_insert
AFTER INSERT ON tasks
FOR EACH ROW
BEGIN
    IF NEW.assigned_to IS NOT NULL AND NEW.assigned_to <> NEW.created_by THEN
        INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
        VALUES (NEW.assigned_to, 'task_assigned', 'Bạn được giao nhiệm vụ',
                NEW.title, 'task', NEW.id, NEW.created_by);
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_tasks_notify_update$$
CREATE TRIGGER trg_tasks_notify_update
AFTER UPDATE ON tasks
FOR EACH ROW
BEGIN
    IF NEW.status <> OLD.status AND NEW.created_by <> COALESCE(NEW.assigned_to, 0) THEN
        INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
        VALUES (NEW.created_by, 'task_updated', 'Nhiệm vụ được cập nhật',
                CONCAT(NEW.title, ': ', NEW.status), 'task', NEW.id, NEW.assigned_to);
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_report_feedback_notify_insert$$
DROP TRIGGER IF EXISTS trg_report_feedback_score_notify_update$$
DROP TRIGGER IF EXISTS trg_report_feedback_replies_notify_insert$$
CREATE TRIGGER trg_report_feedback_notify_insert
AFTER INSERT ON report_feedback
FOR EACH ROW
BEGIN
    INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
    SELECT gm.user_id, 'report_feedback',
           IF(NEW.score IS NULL, 'Báo cáo có nhận xét mới', 'Báo cáo có điểm mới'),
           CONCAT(
               NEW.content,
               IF(NEW.score IS NULL, '', CONCAT(' · Điểm: ', CAST(NEW.score AS CHAR), '/10'))
           ),
           'report_version', NEW.report_version_id, NEW.lecturer_user_id
    FROM report_versions rv
    JOIN reports r ON r.id = rv.report_id
    JOIN group_members gm ON gm.group_id = r.group_id AND gm.status = 'active'
    WHERE rv.id = NEW.report_version_id
      AND gm.user_id <> NEW.lecturer_user_id;
END$$

CREATE TRIGGER trg_report_feedback_score_notify_update
AFTER UPDATE ON report_feedback
FOR EACH ROW
BEGIN
    IF NEW.score IS NOT NULL AND NOT (NEW.score <=> OLD.score) THEN
        INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
        SELECT gm.user_id, 'report_feedback', 'Điểm báo cáo được cập nhật',
               CONCAT('Điểm mới: ', CAST(NEW.score AS CHAR), '/10'),
               'report_version', NEW.report_version_id, NEW.lecturer_user_id
        FROM report_versions rv
        JOIN reports r ON r.id = rv.report_id
        JOIN group_members gm ON gm.group_id = r.group_id AND gm.status = 'active'
        WHERE rv.id = NEW.report_version_id
          AND gm.user_id <> NEW.lecturer_user_id;
    END IF;
END$$

CREATE TRIGGER trg_report_feedback_replies_notify_insert
AFTER INSERT ON report_feedback_replies
FOR EACH ROW
BEGIN
    INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
    SELECT rf.lecturer_user_id, 'report_feedback_reply', 'Sinh viên phản hồi nhận xét báo cáo',
           CONCAT(student.full_name, ' trong nhóm ', g.group_name, ' đã phản hồi: ', NEW.content),
           'report_feedback', NEW.feedback_id, NEW.student_user_id
    FROM report_feedback rf
    JOIN report_versions rv ON rv.id = rf.report_version_id
    JOIN reports r ON r.id = rv.report_id
    JOIN student_groups g ON g.id = r.group_id
    JOIN users student ON student.id = NEW.student_user_id
    WHERE rf.id = NEW.feedback_id
      AND rf.lecturer_user_id <> NEW.student_user_id;
END$$

DROP TRIGGER IF EXISTS trg_topic_registrations_notify_update$$
CREATE TRIGGER trg_topic_registrations_notify_update
AFTER UPDATE ON topic_registrations
FOR EACH ROW
BEGIN
    IF NEW.status <> OLD.status THEN
        INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
        SELECT gm.user_id, 'topic_registration', 'Đăng ký đề tài được cập nhật',
               CONCAT(t.title, ': ', NEW.status), 'topic_registration', NEW.id, NEW.reviewed_by
        FROM project_topics t
        JOIN group_members gm ON gm.group_id = NEW.group_id AND gm.status = 'active'
        WHERE t.id = NEW.topic_id
          AND gm.user_id <> COALESCE(NEW.reviewed_by, 0);
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_defense_schedules_notify_insert$$
CREATE TRIGGER trg_defense_schedules_notify_insert
AFTER INSERT ON defense_schedules
FOR EACH ROW
BEGIN
    INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id)
    SELECT gm.user_id, 'defense_scheduled', 'Lịch bảo vệ đồ án',
           CONCAT(DATE_FORMAT(NEW.defense_at, '%d/%m/%Y %H:%i'),
                  IF(NEW.location IS NULL, '', CONCAT(' - ', NEW.location))),
           'defense_schedule', NEW.id
    FROM group_members gm
    WHERE gm.group_id = NEW.group_id AND gm.status = 'active';
END$$

DROP TRIGGER IF EXISTS trg_defense_schedules_notify_update$$
CREATE TRIGGER trg_defense_schedules_notify_update
AFTER UPDATE ON defense_schedules
FOR EACH ROW
BEGIN
    IF NEW.defense_at <> OLD.defense_at
       OR NOT (NEW.location <=> OLD.location)
       OR NEW.status <> OLD.status THEN
        INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id)
        SELECT gm.user_id, 'defense_schedule_updated', 'Lịch bảo vệ được cập nhật',
               CONCAT(DATE_FORMAT(NEW.defense_at, '%d/%m/%Y %H:%i'),
                      IF(NEW.location IS NULL, '', CONCAT(' - ', NEW.location))),
               'defense_schedule', NEW.id
        FROM group_members gm
        WHERE gm.group_id = NEW.group_id AND gm.status = 'active';
    END IF;
END$$

DELIMITER ;
