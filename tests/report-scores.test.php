<?php
declare(strict_types=1);

require_once __DIR__ . '/../Code/Backend/database.php';
require_once __DIR__ . '/../Code/Backend/report_scores.php';

$conn->exec('CREATE TEMPORARY TABLE student_groups (id INT PRIMARY KEY, group_name VARCHAR(50), leader_user_id INT)');
$conn->exec('CREATE TEMPORARY TABLE group_members (group_id INT, user_id INT, status VARCHAR(20))');
$conn->exec('CREATE TEMPORARY TABLE group_lecturers (group_id INT, lecturer_user_id INT)');
$conn->exec('CREATE TEMPORARY TABLE reports (id INT PRIMARY KEY, group_id INT)');
$conn->exec('CREATE TEMPORARY TABLE report_versions (id INT PRIMARY KEY, report_id INT, version_no INT)');
$conn->exec('CREATE TEMPORARY TABLE report_feedback (report_version_id INT, score DECIMAL(4,2) NULL)');
$conn->exec("INSERT INTO student_groups VALUES (1, 'A', 1), (2, 'B', 2)");
$conn->exec("INSERT INTO group_members VALUES (1, 3, 'active'), (2, 3, 'removed')");
$conn->exec('INSERT INTO group_lecturers VALUES (1, 10), (2, 10), (1, 11)');
$conn->exec('INSERT INTO reports VALUES (1, 1), (2, 1), (3, 1), (4, 2)');
$conn->exec('INSERT INTO report_versions VALUES (1, 1, 1), (2, 1, 2), (3, 2, 1), (4, 3, 1), (5, 3, 2), (6, 4, 1)');
$conn->exec('INSERT INTO report_feedback VALUES (1, 10), (2, 2), (2, 8), (2, NULL), (3, 9), (4, 10), (6, 0)');

function expectScores(array $actual, array $expected): void
{
    $result = array_map(static fn (array $row): array => [
        (int) $row['group_id'],
        (float) $row['total_score'],
        (int) $row['graded_reports'],
    ], $actual);
    if ($result !== $expected) {
        throw new RuntimeException('Unexpected report scores: ' . json_encode($result));
    }
}

expectScores(reportGroupScores($conn, ['id' => 3, 'role' => 'student']), [[1, 7.0, 2]]);
expectScores(reportGroupScores($conn, ['id' => 10, 'role' => 'lecturer']), [[1, 7.0, 2], [2, 0.0, 1]]);
expectScores(reportGroupScores($conn, ['id' => 11, 'role' => 'lecturer']), []);
expectScores(reportGroupScores($conn, ['id' => 1, 'role' => 'admin'], 2), [[2, 0.0, 1]]);
echo "Report score tests passed.\n";
