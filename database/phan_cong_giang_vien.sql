-- Nhom duoc phan cong cho giang vien. Nguoi dao tao co the phan cong
-- ngau nhien, can bang tai va moi nhom chi co mot giang vien huong dan.
USE eduprojecthub;

CREATE TABLE IF NOT EXISTS group_lecturers (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    group_id            BIGINT UNSIGNED NOT NULL,
    lecturer_user_id    BIGINT UNSIGNED NOT NULL,
    assigned_by         BIGINT UNSIGNED NOT NULL,
    assigned_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_group_lecturer (group_id, lecturer_user_id),
    KEY idx_group_lecturers_lecturer (lecturer_user_id),

    CONSTRAINT fk_group_lecturers_group
      FOREIGN KEY (group_id) REFERENCES student_groups(id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_group_lecturers_user
      FOREIGN KEY (lecturer_user_id) REFERENCES users(id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_group_lecturers_assigner
      FOREIGN KEY (assigned_by) REFERENCES users(id)
      ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Moi giang vien chi duoc huong dan toi da 3 nhom chua giai tan.
DROP TRIGGER IF EXISTS trg_group_lecturers_max_three;
DELIMITER $$
CREATE TRIGGER trg_group_lecturers_max_three
BEFORE INSERT ON group_lecturers
FOR EACH ROW
BEGIN
    DECLARE current_count INT;

    SELECT COUNT(*)
    INTO current_count
    FROM group_lecturers gl
    JOIN student_groups sg ON sg.id = gl.group_id
    WHERE gl.lecturer_user_id = NEW.lecturer_user_id
      AND sg.status <> 'dissolved';

    IF current_count >= 3 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Moi giang vien chi duoc phan cong toi da 3 nhom';
    END IF;
END$$
DELIMITER ;

DROP TRIGGER IF EXISTS trg_group_lecturers_max_three_update;
DELIMITER $$
CREATE TRIGGER trg_group_lecturers_max_three_update
BEFORE UPDATE ON group_lecturers
FOR EACH ROW
BEGIN
    DECLARE current_count INT;

    IF NEW.lecturer_user_id <> OLD.lecturer_user_id THEN
        SELECT COUNT(*)
        INTO current_count
        FROM group_lecturers gl
        JOIN student_groups sg ON sg.id = gl.group_id
        WHERE gl.lecturer_user_id = NEW.lecturer_user_id
          AND sg.status <> 'dissolved';

        IF current_count >= 3 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Moi giang vien chi duoc phan cong toi da 3 nhom';
        END IF;
    END IF;
END$$
DELIMITER ;