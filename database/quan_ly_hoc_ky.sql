USE eduprojecthub;

-- ========================================================
-- Module M4: Quản lý học kỳ / Đợt đồ án (FR02)
-- Bảng: project_rounds
-- ========================================================

CREATE TABLE IF NOT EXISTS project_rounds (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    round_code      VARCHAR(30) NOT NULL,
    round_name      VARCHAR(150) NOT NULL,
    semester        VARCHAR(50) NULL,
    academic_year   VARCHAR(20) NULL,
    start_date      DATE NULL,
    end_date        DATE NULL,
    min_members     TINYINT UNSIGNED NOT NULL DEFAULT 2,
    max_members     TINYINT UNSIGNED NOT NULL DEFAULT 5,
    status          ENUM('draft', 'open', 'in_progress', 'closed') NOT NULL DEFAULT 'draft',
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_round_code (round_code),
    CONSTRAINT chk_round_member_limits CHECK (min_members >= 1 AND max_members >= min_members),
    CONSTRAINT chk_round_dates CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
