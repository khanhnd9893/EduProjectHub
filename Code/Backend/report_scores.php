<?php
declare(strict_types=1);

require_once __DIR__ . '/api_common.php';

function reportGroupScores(PDO $pdo, array $actor, ?int $groupId = null): array
{
    $sql = 'SELECT g.id AS group_id, g.group_name,
                   AVG(scored_reports.report_score) AS total_score,
                   COUNT(*) AS graded_reports
            FROM student_groups g
            JOIN (
                SELECT r.id, r.group_id, AVG(rf.score) AS report_score
                FROM reports r
                JOIN (
                    SELECT rv.report_id, rf.lecturer_user_id, MAX(rf.id) AS feedback_id
                    FROM report_feedback rf
                    JOIN report_versions rv ON rv.id = rf.report_version_id
                    WHERE rf.score IS NOT NULL
                    GROUP BY rv.report_id, rf.lecturer_user_id
                ) latest_scores ON latest_scores.report_id = r.id
                JOIN report_feedback rf ON rf.id = latest_scores.feedback_id
                GROUP BY r.id, r.group_id
            ) scored_reports ON scored_reports.group_id = g.id';
    $conditions = [];
    $params = [];
    if (apiIsStudentRole($actor)) {
        $conditions[] = "(g.leader_user_id = ? OR EXISTS (
            SELECT 1 FROM group_members gm
            WHERE gm.group_id = g.id AND gm.user_id = ? AND gm.status = 'active'
        ))";
        $params[] = $actor['id'];
        $params[] = $actor['id'];
    } elseif ($actor['role'] === 'lecturer') {
        $conditions[] = 'EXISTS (
            SELECT 1 FROM group_lecturers gl
            WHERE gl.group_id = g.id AND gl.lecturer_user_id = ?
        )';
        $params[] = $actor['id'];
    } else {
        apiRequire(apiCanViewAllData($actor), 403, 'Bạn không có quyền xem điểm báo cáo.');
    }
    if ($actor['role'] !== 'admin') {
        $conditions[] = "g.status <> 'dissolved'";
    }
    if ($groupId !== null) {
        $conditions[] = 'g.id = ?';
        $params[] = $groupId;
    }
    if ($conditions !== []) {
        $sql .= ' WHERE ' . implode(' AND ', $conditions);
    }
    $sql .= ' GROUP BY g.id, g.group_name ORDER BY g.group_name, g.id';
    $statement = $pdo->prepare($sql);
    $statement->execute($params);
    return $statement->fetchAll(PDO::FETCH_ASSOC);
}
