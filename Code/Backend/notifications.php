<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
session_set_cookie_params([
    'httponly' => true,
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'samesite' => 'Lax',
]);
session_start();
require_once __DIR__ . '/api_common.php';

try {
    require_once __DIR__ . '/database.php';
    $pdo = $conn;
    $actor = apiRequireActor($pdo);
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $action = $_GET['action'] ?? ($method === 'GET' ? 'notifications' : '');

    if ($method === 'GET' && $action === 'notifications') {
        $limit = filter_var($_GET['limit'] ?? 50, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]]);
        apiRequire($limit !== false, 400, 'limit phải từ 1 đến 100.');
        $statement = $pdo->prepare(
            'SELECT n.id, n.type, n.title, n.body, n.entity_type, n.entity_id,
                    n.actor_user_id, n.is_read, n.created_at,
                    task.due_at AS task_due_at, task.status AS task_status,
                    task.group_id AS task_group_id,
                    task_group.leader_user_id AS task_group_leader_id,
                    report.deadline AS report_deadline, report.status AS report_status,
                    feedback_group.group_name AS feedback_group_name,
                    invitation.status AS invitation_status
             FROM notifications n
             LEFT JOIN tasks task
               ON n.entity_type = \'task\' AND task.id = n.entity_id
             LEFT JOIN student_groups task_group ON task_group.id = task.group_id
             LEFT JOIN reports report
               ON n.entity_type = \'report\' AND report.id = n.entity_id
             LEFT JOIN report_feedback feedback
               ON n.type = \'report_feedback_reply\'
              AND n.entity_type = \'report_feedback\'
              AND feedback.id = n.entity_id
             LEFT JOIN report_versions feedback_version
               ON feedback_version.id = feedback.report_version_id
             LEFT JOIN reports feedback_report
               ON feedback_report.id = feedback_version.report_id
             LEFT JOIN student_groups feedback_group
               ON feedback_group.id = feedback_report.group_id
             LEFT JOIN group_invitations invitation
               ON n.entity_type IN (\'team_invitation\', \'group_invitation\')
              AND invitation.id = n.entity_id
             WHERE n.user_id = ?
               AND (
                   n.entity_type IS NULL
                   OR n.entity_type <> \'task\'
                   OR (
                       task.id IS NOT NULL
                       AND (
                           task_group.leader_user_id = ?
                           OR EXISTS (
                               SELECT 1 FROM group_members task_member
                               WHERE task_member.group_id = task.group_id
                                 AND task_member.user_id = ?
                                 AND task_member.status = \'active\'
                           )
                       )
                   )
               )
               AND (
                   n.entity_type IS NULL
                   OR n.entity_type <> \'report\'
                   OR report.id IS NOT NULL
               )
               AND (
                   n.entity_type IS NULL
                   OR n.entity_type NOT IN (\'team_invitation\', \'group_invitation\')
                   OR invitation.id IS NOT NULL
               )
             ORDER BY n.created_at DESC, n.id DESC LIMIT ?'
        );
        $statement->bindValue(1, (int) $actor['id'], PDO::PARAM_INT);
        $statement->bindValue(2, (int) $actor['id'], PDO::PARAM_INT);
        $statement->bindValue(3, (int) $actor['id'], PDO::PARAM_INT);
        $statement->bindValue(4, (int) $limit, PDO::PARAM_INT);
        $statement->execute();
        apiRespond(200, ['data' => $statement->fetchAll(PDO::FETCH_ASSOC)]);
    }

    if ($method === 'PATCH' && $action === 'read') {
        $body = apiReadJsonBody();
        apiRequireCsrf($body);
        $id = filter_var($body['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        apiRequire($id !== false, 400, 'id phải là số nguyên dương.');
        $statement = $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?');
        $statement->execute([(int) $id, (int) $actor['id']]);
        apiRequire($statement->rowCount() === 1, 404, 'Không tìm thấy thông báo chưa đọc.');
        apiRespond(200, ['message' => 'Đã đánh dấu thông báo đã đọc.']);
    }

    if ($method === 'PATCH' && $action === 'read_all') {
        $body = apiReadJsonBody();
        apiRequireCsrf($body);
        $statement = $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0');
        $statement->execute([(int) $actor['id']]);
        apiRespond(200, ['data' => ['updated' => $statement->rowCount()]]);
    }

    apiRespond(404, ['error' => 'Không tìm thấy thao tác API.']);
} catch (PDOException $exception) {
    error_log($exception->getMessage());
    apiRespond(500, ['error' => 'Lỗi cơ sở dữ liệu. Vui lòng thử lại sau.']);
} catch (RuntimeException $exception) {
    $status = $exception->getCode();
    apiRespond($status >= 400 && $status <= 599 ? $status : 400, ['error' => $exception->getMessage()]);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    apiRespond(500, ['error' => 'Đã xảy ra lỗi máy chủ. Vui lòng thử lại sau.']);
}
