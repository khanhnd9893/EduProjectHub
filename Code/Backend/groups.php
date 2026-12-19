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

class ApiException extends RuntimeException
{
    public $httpStatus;

    /** Khởi tạo lỗi API kèm mã trạng thái HTTP cần trả về. */
    public function __construct(int $httpStatus, string $message)
    {
        parent::__construct($message);
        $this->httpStatus = $httpStatus;
    }
}

/** Trả JSON với mã HTTP tương ứng rồi kết thúc yêu cầu. */
function respond(int $status, array $data): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Chuẩn bị và thực thi truy vấn SQL với các tham số truyền vào. */
function queryStatement(PDO $pdo, string $sql, array $params = []): PDOStatement
{
    $statement = $pdo->prepare($sql);
    $statement->execute($params);
    return $statement;
}

/** Dừng xử lý bằng lỗi API nếu điều kiện không được đáp ứng. */
function requireValue(bool $condition, int $status, string $message): void
{
    if (!$condition) {
        throw new ApiException($status, $message);
    }
}

/** Kiểm tra và chuyển giá trị thành ID nguyên dương. */
function positiveId($value, string $field): int
{
    $id = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    requireValue($id !== false, 400, "$field phải là số nguyên dương.");
    return (int) $id;
}

/** Đếm số ký tự UTF-8, dùng fallback khi không có mbstring. */
function textLength(string $value): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($value, 'UTF-8');
    }

    $count = preg_match_all('/./us', $value);
    return $count === false ? strlen($value) : $count;
}

/** Đọc và xác thực phần thân JSON của yêu cầu. */
function readJsonBody(): array
{
    $rawBody = file_get_contents('php://input');
    $body = is_string($rawBody) && trim($rawBody) !== ''
        ? json_decode($rawBody, true)
        : $_POST;
    if (!is_array($body) && is_array($_POST)) {
        $body = $_POST;
    }
    requireValue(is_array($body), 400, 'Nội dung yêu cầu phải là JSON hợp lệ.');
    return $body;
}

/** Xác thực CSRF token từ header hoặc phần thân yêu cầu. */
function requireCsrfToken(array $body): void
{
    $providedToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($body['csrf_token'] ?? '');
    requireValue(
        is_string($providedToken)
            && isset($_SESSION['csrf_token'])
            && hash_equals($_SESSION['csrf_token'], $providedToken),
        403,
        'CSRF token không hợp lệ hoặc đã hết hạn.'
    );
}

/** Lấy thông tin nhóm; có thể khóa bản ghi trong giao dịch. */
function getGroup(PDO $pdo, int $groupId, bool $forUpdate = false): array
{
    if ($forUpdate) {
        $sql = 'SELECT id, group_code, group_name, description, project_round_id,
                       leader_user_id, created_by, status, created_at, updated_at, dissolved_at
                FROM student_groups WHERE id = ? FOR UPDATE';
    } else {
        $sql = 'SELECT sg.id, sg.group_code, sg.group_name, sg.description, sg.project_round_id,
                       pr.round_code, pr.round_name, sg.leader_user_id, leader.full_name AS leader_name,
                       leader.student_code AS leader_student_code,
                       sg.created_by, creator.full_name AS creator_name,
                       creator.student_code AS creator_student_code,
                       creator.role AS creator_role,
                       sg.status, sg.created_at, sg.updated_at, sg.dissolved_at
                FROM student_groups sg
                JOIN project_rounds pr ON pr.id = sg.project_round_id
                JOIN users leader ON leader.id = sg.leader_user_id
                JOIN users creator ON creator.id = sg.created_by
                WHERE sg.id = ?';
    }

    $statement = queryStatement($pdo, $sql, [$groupId]);
    $group = $statement->fetch(PDO::FETCH_ASSOC);
    requireValue($group !== false, 404, 'Không tìm thấy nhóm.');
    return $group;
}

/** Yêu cầu người gọi là trưởng nhóm của nhóm tương ứng. */
function requireGroupManager(array $group, array $actor): void
{
    requireValue(
        apiIsStudentRole($actor)
            && (int) $group['leader_user_id'] === (int) $actor['id'],
        403,
        'Chỉ trưởng nhóm của nhóm này mới được thực hiện thao tác này.'
    );
}

/** Tự động chuyển nhóm từ mới tạo (forming) sang đã tạo nhóm (active) sau 2 ngày kể từ lúc tạo. */
function autoActivateExpiredFormingGroups(PDO $pdo): void
{
    $pdo->exec(
        "UPDATE student_groups
         SET status = 'active'
         WHERE status = 'forming'
           AND created_at <= DATE_SUB(NOW(), INTERVAL 2 DAY)"
    );
}

/** Chỉ cho phép đăng ký thành viên trong 2 ngày kể từ lúc tạo nhóm. */
function requireGroupRegistrationOpen(PDO $pdo, array $group): void
{
    $isOpen = queryStatement(
        $pdo,
        'SELECT created_at > DATE_SUB(NOW(), INTERVAL 2 DAY)
         FROM student_groups WHERE id = ?',
        [(int) $group['id']]
    )->fetchColumn();
    requireValue(
        $isOpen !== false && (int) $isOpen === 1,
        409,
        'Thời hạn đăng ký thành viên đã kết thúc (2 ngày kể từ khi tạo nhóm).'
    );
}

/** Kiểm tra người gọi có quyền xem nhóm theo vai trò của họ. */
function requireGroupViewer(PDO $pdo, array $group, array $actor): void
{
    requireValue(
        $group['status'] !== 'dissolved' || $actor['role'] === 'admin',
        404,
        'Không tìm thấy nhóm.'
    );

    if (apiCanViewAllData($actor) || $actor['role'] === 'lecturer') {
        return;
    }

    $sql = "SELECT 1 FROM student_groups sg_access
            WHERE sg_access.id = ?
              AND (
                sg_access.leader_user_id = ?
                OR EXISTS (
                    SELECT 1 FROM group_members gm_access
                    WHERE gm_access.group_id = sg_access.id
                      AND gm_access.user_id = ?
                      AND gm_access.status = 'active'
                )
              )";
    $statement = $pdo->prepare($sql);
    $statement->execute([$group['id'], $actor['id'], $actor['id']]);
    requireValue(
        $statement->fetchColumn() !== false,
        403,
        'Bạn không có quyền xem thông tin nhóm này.'
    );
}

/** Kiểm tra trường văn bản bắt buộc, kiểu dữ liệu và giới hạn độ dài. */
function validateGroupText(array $body, string $field, int $maxLength, bool $required): ?string
{
    if (!array_key_exists($field, $body)) {
        requireValue(!$required, 400, "Thiếu trường $field.");
        return null;
    }


    if ($field === 'description' && $body[$field] === null) {
        return null;
    }

    requireValue(is_string($body[$field]), 400, "$field phải là chuỗi.");
    $value = trim($body[$field]);
    requireValue(!$required || $value !== '', 400, "$field không được để trống.");
    requireValue(textLength($value) <= $maxLength, 400, "$field vượt quá $maxLength ký tự.");
    if ($field === 'description') {
        requireValue(strlen($value) <= $maxLength, 400, "$field vượt quá giới hạn lưu trữ.");
    }
    return $value;
}

try {
    require_once __DIR__ . '/database.php';
    $pdo = $conn;

    $userId = filter_var(
        $_SESSION['user_id'] ?? null,
        FILTER_VALIDATE_INT,
        ['options' => ['min_range' => 1]]
    );
    requireValue($userId !== false, 401, 'Vui lòng đăng nhập để sử dụng API.');

    $statement = queryStatement($pdo, "SELECT id, role FROM users WHERE id = ? AND account_status = 'active'", [(int) $userId]);
    $actor = $statement->fetch();
    requireValue($actor !== false, 401, 'Tài khoản không tồn tại hoặc đã bị khóa.');

    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $action = $_GET['action'] ?? ($method === 'GET' ? 'groups' : '');

    if ($method === 'GET' && $action === 'csrf') {
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        respond(200, ['csrf_token' => $_SESSION['csrf_token']]);
    }

    autoActivateExpiredFormingGroups($pdo);

    if ($method === 'GET' && $action === 'lecturer_assignments') {
        requireValue(apiIsTrainingManager($actor), 403, 'Chỉ người đào tạo mới được xem phân công giảng viên.');

        $statement = queryStatement(
            $pdo,
            "SELECT u.id, u.full_name, u.department, gl.group_id
             FROM users u
             LEFT JOIN (
                 SELECT gl.lecturer_user_id, gl.group_id
                 FROM group_lecturers gl
                 JOIN student_groups sg ON sg.id = gl.group_id
                 WHERE sg.status <> 'dissolved'
             ) gl ON gl.lecturer_user_id = u.id
             WHERE u.role = 'lecturer' AND u.account_status = 'active'
             ORDER BY u.full_name, u.id, gl.group_id"
        );
        $lecturers = [];
        foreach ($statement->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $lecturerId = (int) $row['id'];
            if (!isset($lecturers[$lecturerId])) {
                $lecturers[$lecturerId] = [
                    'id' => $lecturerId,
                    'full_name' => $row['full_name'],
                    'department' => $row['department'],
                    'group_ids' => [],
                ];
            }
            if ($row['group_id'] !== null) {
                $lecturers[$lecturerId]['group_ids'][] = (int) $row['group_id'];
            }
        }

        respond(200, ['data' => array_values($lecturers)]);
    }

    $body = in_array($method, ['POST', 'PATCH', 'DELETE'], true) ? readJsonBody() : [];
    if (in_array($method, ['POST', 'PATCH', 'DELETE'], true)) {
        requireCsrfToken($body);
    }

    if ($method === 'GET' && $action === 'groups') {
        $where = [];
        $params = [];
        $scope = $_GET['scope'] ?? 'all';
        requireValue(in_array($scope, ['all', 'assigned'], true), 400, 'Phạm vi lọc nhóm không hợp lệ.');

        if ($actor['role'] !== 'admin') {
            $where[] = "sg.status <> 'dissolved'";
        }

        if (apiIsStudentRole($actor)) {
            $where[] = '(sg.leader_user_id = ? OR EXISTS (
                SELECT 1 FROM group_members gm_access
                WHERE gm_access.group_id = sg.id
                  AND gm_access.user_id = ?
                  AND gm_access.status = \'active\'
            ))';
            $params[] = $actor['id'];
            $params[] = $actor['id'];
        } elseif ($actor['role'] === 'lecturer' && $scope === 'assigned') {
            $where[] = 'EXISTS (
                SELECT 1 FROM group_lecturers gl_access
                WHERE gl_access.group_id = sg.id
                  AND gl_access.lecturer_user_id = ?
            )';
            $params[] = $actor['id'];
        }

        if (isset($_GET['round_id'])) {
            $where[] = 'sg.project_round_id = ?';
            $params[] = positiveId($_GET['round_id'], 'round_id');
        }
        if (isset($_GET['status'])) {
            $allowedStatuses = ['forming', 'active', 'completed', 'dissolved'];
            requireValue(in_array($_GET['status'], $allowedStatuses, true), 400, 'Trạng thái nhóm không hợp lệ.');
            $where[] = 'sg.status = ?';
            $params[] = $_GET['status'];
        }

        $sql = 'SELECT sg.id, sg.group_code, sg.group_name, sg.description,
                       sg.project_round_id, pr.round_code, pr.round_name, sg.leader_user_id, sg.created_by,
                       leader.full_name AS leader_name,
                       leader.student_code AS leader_student_code,
                       creator.full_name AS creator_name,
                       creator.student_code AS creator_student_code,
                       creator.role AS creator_role,
                       sg.status,
                       (SELECT COUNT(*) FROM group_members gm
                        WHERE gm.group_id = sg.id AND gm.status = \'active\') AS active_member_count,
                       (SELECT COUNT(*) FROM group_members gm_hist
                        WHERE gm_hist.group_id = sg.id AND gm_hist.status IN (\'active\', \'removed\')) AS total_member_count,
                       sg.created_at, sg.updated_at, sg.dissolved_at
                FROM student_groups sg
                JOIN project_rounds pr ON pr.id = sg.project_round_id
                JOIN users leader ON leader.id = sg.leader_user_id
                JOIN users creator ON creator.id = sg.created_by';
        if ($where !== []) {
            $sql .= ' WHERE ' . implode(' AND ', $where);
        }
        $sql .= ' ORDER BY sg.created_at DESC, sg.id DESC';

        $statement = queryStatement($pdo, $sql, $params);
        respond(200, ['data' => $statement->fetchAll()]);
    }

    if ($method === 'GET' && $action === 'group') {
        $groupId = positiveId($_GET['id'] ?? null, 'id');
        $group = getGroup($pdo, $groupId);
        requireGroupViewer($pdo, $group, $actor);
        $memberStatuses = $group['status'] === 'dissolved'
            ? "('active', 'removed')"
            : "('active')";
        $statement = queryStatement($pdo, "SELECT gm.id AS group_member_id, u.id AS user_id,
                    u.student_code, u.full_name, gm.member_role, gm.status,
                    gm.joined_at, gm.left_at
             FROM group_members gm
             JOIN users u ON u.id = gm.user_id
             WHERE gm.group_id = ? AND gm.status IN $memberStatuses
             ORDER BY gm.member_role DESC, gm.joined_at ASC", [$groupId]);
        $group['members'] = $statement->fetchAll();
        respond(200, ['data' => $group]);
    }

    if ($method === 'GET' && $action === 'available_students') {
        $groupId = positiveId($_GET['group_id'] ?? null, 'group_id');
        $group = getGroup($pdo, $groupId);
        if ($actor['role'] !== 'admin') {
            requireGroupManager($group, $actor);
        }
        requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Nhóm không còn nhận thành viên.');

        $statement = queryStatement($pdo, "SELECT u.id, u.student_code, u.full_name
             FROM users u
             JOIN project_rounds pr ON pr.id = ?
             WHERE u.role IN ('student', 'team_leader')
               AND u.account_status = 'active'
               AND NOT EXISTS (
                   SELECT 1 FROM group_members current_member
                   WHERE current_member.group_id = ?
                     AND current_member.user_id = u.id
                     AND current_member.status = 'active'
               )
               AND NOT EXISTS (
                   SELECT 1
                   FROM group_members other_member
                   JOIN student_groups other_group ON other_group.id = other_member.group_id
                   WHERE other_member.user_id = u.id
                     AND other_member.status = 'active'
                     AND other_group.project_round_id = pr.id
                     AND other_group.status IN ('forming', 'active')
               )
               AND (
                   SELECT COUNT(*) FROM group_members member_count
                   WHERE member_count.group_id = ?
                     AND member_count.status = 'active'
               ) < pr.max_members
             ORDER BY u.full_name, u.id", [$group['project_round_id'], $groupId, $groupId]);
        respond(200, ['data' => $statement->fetchAll()]);
    }

    if ($method === 'GET' && $action === 'requests') {
        $groupId = positiveId($_GET['group_id'] ?? null, 'group_id');
        $group = getGroup($pdo, $groupId);
        if ($actor['role'] !== 'admin') {
            requireGroupManager($group, $actor);
        }
        $statement = queryStatement($pdo, 'SELECT gr.id, gr.group_id, gr.user_id, u.full_name, gr.message,
                    gr.status, gr.requested_at, gr.reviewed_by, gr.reviewed_at, gr.review_note
             FROM group_requests gr
             JOIN users u ON u.id = gr.user_id
             WHERE gr.group_id = ?
             ORDER BY gr.requested_at DESC, gr.id DESC', [$groupId]);
        respond(200, ['data' => $statement->fetchAll()]);
    }

    if ($method === 'POST' && $action === 'request') {
        requireValue(apiIsStudentRole($actor), 403, 'Chỉ sinh viên mới được gửi yêu cầu tham gia nhóm.');
        // Sinh viên chưa có nhóm không xem được danh sách nhóm, nên cho gửi bằng mã nhóm do trưởng nhóm cung cấp.
        $groupCode = validateGroupText($body, 'group_code', 30, false);
        if ($groupCode !== null && $groupCode !== '') {
            $statement = queryStatement($pdo, "SELECT sg.id
                 FROM student_groups sg
                 JOIN project_rounds pr ON pr.id = sg.project_round_id
                 WHERE sg.group_code = ? AND sg.status IN ('forming', 'active')
                 ORDER BY pr.status = 'open' DESC, sg.created_at DESC
                 LIMIT 1", [$groupCode]);
            $foundGroupId = $statement->fetchColumn();
            requireValue($foundGroupId !== false, 404, 'Không tìm thấy nhóm đang nhận thành viên với mã này.');
            $groupId = (int) $foundGroupId;
        } else {
            $groupId = positiveId($body['group_id'] ?? null, 'group_id');
        }
        $message = validateGroupText($body, 'message', 500, false);
        $group = getGroup($pdo, $groupId);
        requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Nhóm không còn nhận thành viên.');
        requireGroupRegistrationOpen($pdo, $group);
        requireValue((int) $group['leader_user_id'] !== (int) $actor['id'], 409, 'Bạn đã là trưởng nhóm.');

        $statement = queryStatement($pdo, "SELECT 1 FROM group_members
             WHERE group_id = ? AND user_id = ? AND status = 'active'", [$groupId, $actor['id']]);
        requireValue($statement->fetchColumn() === false, 409, 'Bạn đã là thành viên của nhóm.');
        $statement = queryStatement($pdo, "SELECT 1
             FROM group_members gm
             JOIN student_groups sg ON sg.id = gm.group_id
             WHERE gm.user_id = ? AND gm.status = 'active'
               AND sg.project_round_id = ?
               AND sg.status IN ('forming', 'active')", [$actor['id'], $group['project_round_id']]);
        requireValue($statement->fetchColumn() === false, 409, 'Bạn đã thuộc một nhóm khác trong đợt đồ án này.');

        $statement = queryStatement($pdo, "SELECT 1 FROM group_requests
             WHERE group_id = ? AND user_id = ? AND status = 'pending'", [$groupId, $actor['id']]);
        requireValue($statement->fetchColumn() === false, 409, 'Bạn đã có yêu cầu đang chờ duyệt.');

        $statement = queryStatement($pdo, 'INSERT INTO group_requests (group_id, user_id, message) VALUES (?, ?, ?)', [$groupId, $actor['id'], $message]);
        respond(201, ['data' => ['id' => (int) $pdo->lastInsertId()]]);
    }

    if ($method === 'PATCH' && $action === 'review_request') {
        $requestId = positiveId($body['request_id'] ?? null, 'request_id');
        $status = $body['status'] ?? null;
        requireValue(in_array($status, ['approved', 'rejected'], true), 400, 'Trạng thái duyệt yêu cầu không hợp lệ.');
        $reviewNote = validateGroupText($body, 'review_note', 500, false);

        $pdo->beginTransaction();
        $statement = queryStatement($pdo, 'SELECT * FROM group_requests WHERE id = ? FOR UPDATE', [$requestId]);
        $request = $statement->fetch();
        requireValue($request !== false, 404, 'Không tìm thấy yêu cầu tham gia nhóm.');
        $group = getGroup($pdo, (int) $request['group_id'], true);
        requireGroupManager($group, $actor);
        requireValue($request['status'] === 'pending', 409, 'Yêu cầu này đã được xử lý.');

        if ($status === 'approved') {
            requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Nhóm không còn nhận thành viên.');
            $statement = queryStatement($pdo, "INSERT INTO group_members (group_id, user_id, member_role, status)
                 VALUES (?, ?, 'member', 'active')", [(int) $group['id'], (int) $request['user_id']]);
        }
        $statement = queryStatement($pdo, 'UPDATE group_requests
             SET status = ?, review_note = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
             WHERE id = ?', [$status, $reviewNote, $actor['id'], $requestId]);
        $pdo->commit();
        respond(200, ['message' => 'Đã xử lý yêu cầu tham gia nhóm.']);
    }

    if ($method === 'GET' && $action === 'invitations') {
        requireValue(apiIsStudentRole($actor), 403, 'Chỉ sinh viên mới có thể xem lời mời nhóm.');
        $statement = queryStatement($pdo, 'SELECT gi.id, gi.group_id, sg.group_name, gi.invited_user_id,
                    gi.invited_by, gi.invite_code, gi.message, gi.status, gi.sent_at,
                    gi.responded_at, gi.expires_at
             FROM group_invitations gi
             JOIN student_groups sg ON sg.id = gi.group_id
             WHERE gi.invited_user_id = ?
             ORDER BY gi.sent_at DESC, gi.id DESC', [$actor['id']]);
        respond(200, ['data' => $statement->fetchAll()]);
    }

    if ($method === 'GET' && $action === 'sent_invitations') {
        requireValue(
            apiCanViewAllData($actor) || apiIsStudentRole($actor),
            403,
            'Không có quyền xem lời mời đã gửi.'
        );
        $sql = 'SELECT gi.id, gi.group_id, sg.group_name, gi.invited_user_id,
                       invitee.full_name AS invited_name, invitee.student_code AS invited_student_code,
                       gi.invited_by, gi.invite_code, gi.message, gi.status, gi.sent_at,
                       gi.responded_at, gi.expires_at
                FROM group_invitations gi
                JOIN student_groups sg ON sg.id = gi.group_id
                JOIN users invitee ON invitee.id = gi.invited_user_id';
        $params = [];
        if (!apiCanViewAllData($actor)) {
            $sql .= ' WHERE sg.leader_user_id = ?';
            $params[] = $actor['id'];
        }
        $sql .= ' ORDER BY gi.sent_at DESC, gi.id DESC';
        $statement = queryStatement($pdo, $sql, $params);
        respond(200, ['data' => $statement->fetchAll()]);
    }

    if ($method === 'POST' && $action === 'invite') {
        $groupId = positiveId($body['group_id'] ?? null, 'group_id');
        $invitedUserId = positiveId($body['invited_user_id'] ?? null, 'invited_user_id');
        $message = validateGroupText($body, 'message', 500, false);
        $group = getGroup($pdo, $groupId);
        requireGroupManager($group, $actor);
        requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Nhóm không còn nhận thành viên.');
        requireGroupRegistrationOpen($pdo, $group);
        $statement = queryStatement($pdo, "SELECT id FROM users
             WHERE id = ? AND role IN ('student', 'team_leader') AND account_status = 'active'", [$invitedUserId]);
        requireValue($statement->fetchColumn() !== false, 404, 'Không tìm thấy tài khoản sinh viên đang hoạt động.');

        $statement = queryStatement($pdo, "SELECT 1 FROM group_members
             WHERE group_id = ? AND user_id = ? AND status = 'active'", [$groupId, $invitedUserId]);
        requireValue($statement->fetchColumn() === false, 409, 'Sinh viên này đã là thành viên của nhóm.');
        $statement = queryStatement($pdo, "SELECT 1
             FROM group_members gm
             JOIN student_groups sg ON sg.id = gm.group_id
             WHERE gm.user_id = ? AND gm.status = 'active'
               AND sg.project_round_id = ?
               AND sg.status IN ('forming', 'active')", [$invitedUserId, $group['project_round_id']]);
        requireValue($statement->fetchColumn() === false, 409, 'Sinh viên đã thuộc một nhóm khác trong đợt đồ án này.');
        $statement = queryStatement($pdo, "SELECT 1 FROM group_invitations
             WHERE group_id = ? AND invited_user_id = ? AND status = 'pending'", [$groupId, $invitedUserId]);
        requireValue($statement->fetchColumn() === false, 409, 'Lời mời đang chờ phản hồi.');

        $pdo->beginTransaction();
        $inviteCode = strtoupper(bin2hex(random_bytes(8)));
        $statement = queryStatement($pdo, 'INSERT INTO group_invitations
             (group_id, invited_user_id, invited_by, invite_code, message)
             VALUES (?, ?, ?, ?, ?)', [$groupId, $invitedUserId, $actor['id'], $inviteCode, $message]);
        $invitationId = (int) $pdo->lastInsertId();

        $notificationBody = 'Nhóm ' . $group['group_code'] . ' - ' . $group['group_name']
            . ' (Trưởng nhóm: ' . $group['leader_name'] . ') mời bạn tham gia nhóm.';
        if ($message !== null && $message !== '') {
            $notificationBody .= ' Lời nhắn: ' . $message;
        }
        queryStatement(
            $pdo,
            "INSERT INTO notifications
                (user_id, type, title, body, entity_type, entity_id, actor_user_id)
             VALUES (?, 'team_invitation', 'Bạn nhận được lời mời vào nhóm', ?, 'team_invitation', ?, ?)",
            [$invitedUserId, $notificationBody, $invitationId, (int) $actor['id']]
        );
        $pdo->commit();
        respond(201, ['data' => ['id' => $invitationId, 'invite_code' => $inviteCode]]);
    }

    if ($method === 'PATCH' && $action === 'respond_invitation') {
        requireValue(apiIsStudentRole($actor), 403, 'Chỉ sinh viên mới có thể phản hồi lời mời.');
        $invitationId = positiveId($body['invitation_id'] ?? null, 'invitation_id');
        $status = $body['status'] ?? null;
        requireValue(in_array($status, ['accepted', 'rejected'], true), 400, 'Trạng thái phản hồi lời mời không hợp lệ.');

        $pdo->beginTransaction();
        $statement = queryStatement($pdo, 'SELECT * FROM group_invitations
             WHERE id = ? AND invited_user_id = ? FOR UPDATE', [$invitationId, $actor['id']]);
        $invitation = $statement->fetch();
        requireValue($invitation !== false, 404, 'Không tìm thấy lời mời nhóm.');
        $group = getGroup($pdo, (int) $invitation['group_id']);
        requireValue($invitation['status'] === 'pending', 409, 'Lời mời này đã được phản hồi.');
        if ($status === 'accepted') {
            $group = getGroup($pdo, (int) $invitation['group_id'], true);
            requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Nhóm không còn nhận thành viên.');
            requireGroupRegistrationOpen($pdo, $group);
            $groupId = (int) $group['id'];
            $statement = queryStatement(
                $pdo,
                'SELECT id, status FROM group_members WHERE group_id = ? AND user_id = ? FOR UPDATE',
                [$groupId, $actor['id']]
            );
            $membership = $statement->fetch();

            $statement = queryStatement(
                $pdo,
                "SELECT 1 FROM group_members gm
                 JOIN student_groups sg ON sg.id = gm.group_id
                 WHERE gm.user_id = ? AND gm.status = 'active'
                   AND gm.group_id <> ? AND sg.project_round_id = ?
                   AND sg.status IN ('forming', 'active')",
                [$actor['id'], $groupId, $group['project_round_id']]
            );
            requireValue(
                $statement->fetchColumn() === false,
                409,
                'Bạn đã thuộc một nhóm khác trong đợt đồ án này.'
            );

            if ($membership === false || $membership['status'] !== 'active') {
                $statement = queryStatement(
                    $pdo,
                    'SELECT pr.max_members,
                            (SELECT COUNT(*) FROM group_members
                             WHERE group_id = ? AND status = \'active\') AS active_member_count
                     FROM project_rounds pr WHERE pr.id = ?',
                    [$groupId, $group['project_round_id']]
                );
                $capacity = $statement->fetch();
                requireValue($capacity !== false, 409, 'Đợt đồ án của nhóm không còn tồn tại.');
                requireValue(
                    (int) $capacity['active_member_count'] < (int) $capacity['max_members'],
                    409,
                    'Nhóm đã đạt số lượng thành viên tối đa.'
                );

                if ($membership === false) {
                    queryStatement(
                        $pdo,
                        "INSERT INTO group_members (group_id, user_id, member_role, status)
                         VALUES (?, ?, 'member', 'active')",
                        [$groupId, $actor['id']]
                    );
                } else {
                    queryStatement(
                        $pdo,
                        "UPDATE group_members
                         SET member_role = 'member', status = 'active',
                             joined_at = CURRENT_TIMESTAMP, left_at = NULL
                         WHERE id = ?",
                        [$membership['id']]
                    );
                }
            }
        }
        $statement = queryStatement($pdo, 'UPDATE group_invitations SET status = ?, responded_at = CURRENT_TIMESTAMP WHERE id = ?', [$status, $invitationId]);
        $pdo->commit();
        respond(200, ['message' => 'Đã phản hồi lời mời nhóm.']);
    }

    if ($method === 'POST' && $action === 'assign_lecturers_random') {
        requireValue(apiIsTrainingManager($actor), 403, 'Chỉ người đào tạo mới được phân công giảng viên.');

        $pdo->beginTransaction();
        $maximumGroupsPerLecturer = 3;

        $lecturerStatement = queryStatement(
            $pdo,
            "SELECT id, full_name, department FROM users
             WHERE role = 'lecturer' AND account_status = 'active'
             ORDER BY id FOR UPDATE"
        );
        $lecturers = $lecturerStatement->fetchAll(PDO::FETCH_ASSOC);

        // Lấy các phân công hiện tại (KHÔNG xóa)
        $existingStatement = queryStatement(
            $pdo,
            "SELECT gl.lecturer_user_id, gl.group_id
             FROM group_lecturers gl
             JOIN student_groups sg ON sg.id = gl.group_id
             WHERE sg.status <> 'dissolved'
             ORDER BY gl.lecturer_user_id, gl.group_id FOR UPDATE"
        );
        $existingByLecturer = [];
        foreach ($existingStatement->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $lid = (int) $row['lecturer_user_id'];
            $gid = (int) $row['group_id'];
            if (!in_array($gid, $existingByLecturer[$lid] ?? [], true)) {
                $existingByLecturer[$lid][] = $gid;
            }
        }

        // Chỉ lấy các nhóm CHƯA có giảng viên
        $groupStatement = queryStatement(
            $pdo,
            "SELECT sg.id
             FROM student_groups sg
             WHERE sg.status <> 'dissolved'
               AND NOT EXISTS (
                   SELECT 1 FROM group_lecturers gl WHERE gl.group_id = sg.id
               )
             ORDER BY sg.id FOR UPDATE"
        );
        $unassignedGroupIds = array_map('intval', $groupStatement->fetchAll(PDO::FETCH_COLUMN));

        $assignments = [];
        $addedGroupsByLecturer = [];
        $remainingCapacity = 0;

        foreach ($lecturers as $lecturer) {
            $lecturerId = (int) $lecturer['id'];
            $currentGroups = $existingByLecturer[$lecturerId] ?? [];
            $remainingCapacity += max(0, $maximumGroupsPerLecturer - count($currentGroups));
            $assignments[$lecturerId] = [
                'id' => $lecturerId,
                'full_name' => $lecturer['full_name'],
                'department' => $lecturer['department'],
                'group_ids' => $currentGroups,
            ];
            $addedGroupsByLecturer[$lecturerId] = [];
        }

        if ($unassignedGroupIds !== []) {
            requireValue($lecturers !== [], 409, 'Chưa có giảng viên đang hoạt động để phân công.');
            requireValue(
                count($unassignedGroupIds) <= $remainingCapacity,
                409,
                'Số nhóm chưa có giảng viên vượt quá khả năng phân công: mỗi giảng viên chỉ được phụ trách tối đa 3 nhóm.'
            );
        }

        shuffle($lecturers);
        shuffle($unassignedGroupIds);

        $lecturerOrder = [];
        foreach ($lecturers as $lecturer) {
            $lecturerOrder[] = (int) $lecturer['id'];
        }

        $insertStatement = $pdo->prepare(
            'INSERT INTO group_lecturers (group_id, lecturer_user_id, assigned_by)
             VALUES (?, ?, ?)'
        );

        foreach ($unassignedGroupIds as $groupId) {
            $chosenLecturerId = null;
            $minAssignedCount = $maximumGroupsPerLecturer;

            // Tìm giảng viên có ít nhóm nhất hiện tại (cũ + mới thêm)
            foreach ($lecturerOrder as $candidateId) {
                $currentCount = count($assignments[$candidateId]['group_ids']);
                if ($currentCount < $maximumGroupsPerLecturer && $currentCount < $minAssignedCount) {
                    $minAssignedCount = $currentCount;
                    $chosenLecturerId = $candidateId;
                }
            }

            requireValue($chosenLecturerId !== null, 409, 'Không thể phân công do đã đạt giới hạn 3 nhóm cho mỗi giảng viên.');
            $insertStatement->execute([$groupId, $chosenLecturerId, (int) $actor['id']]);
            $assignments[$chosenLecturerId]['group_ids'][] = $groupId;
            $addedGroupsByLecturer[$chosenLecturerId][] = $groupId;
        }

        // Chỉ gửi thông báo cho giảng viên được bổ sung thêm nhóm mới
        $notificationStatement = $pdo->prepare(
            "INSERT INTO notifications
                (user_id, type, title, body, entity_type, actor_user_id)
             VALUES (?, 'lecturer_assignment', 'Bạn được phân công thêm nhóm hướng dẫn', ?, 'lecturer_assignment', ?)"
        );
        foreach ($addedGroupsByLecturer as $lecturerId => $newGroupIds) {
            if ($newGroupIds === []) {
                continue;
            }

            $placeholders = implode(',', array_fill(0, count($newGroupIds), '?'));
            $groupDetailsStatement = queryStatement(
                $pdo,
                "SELECT sg.group_code, sg.group_name,
                        GROUP_CONCAT(DISTINCT pt.title ORDER BY pt.title SEPARATOR ', ') AS topic_titles
                 FROM student_groups sg
                 LEFT JOIN topic_registrations tr
                   ON tr.group_id = sg.id AND tr.status = 'approved'
                 LEFT JOIN project_topics pt ON pt.id = tr.topic_id
                 WHERE sg.id IN ($placeholders)
                 GROUP BY sg.id, sg.group_code, sg.group_name
                 ORDER BY sg.group_name, sg.id",
                $newGroupIds
            );
            $groupDescriptions = [];
            foreach ($groupDetailsStatement->fetchAll(PDO::FETCH_ASSOC) as $group) {
                $topicTitles = $group['topic_titles'] ?: 'Chưa có đề tài được duyệt';
                $groupDescriptions[] = $group['group_code'] . ' - '
                    . $group['group_name'] . ': ' . $topicTitles;
            }
            $notificationStatement->execute([
                $lecturerId,
                implode('; ', $groupDescriptions),
                (int) $actor['id'],
            ]);
        }

        $pdo->commit();
        respond(200, [
            'message' => $unassignedGroupIds === []
                ? 'Tất cả nhóm hiện tại đã có giảng viên, không có nhóm mới nào cần phân công.'
                : 'Đã bổ sung phân công ngẫu nhiên đều cho các nhóm chưa có giảng viên.',
            'data' => array_values($assignments),
        ]);
    }


    if ($method === 'POST' && $action === 'create') {
        requireValue(apiIsStudentRole($actor), 403, 'Chỉ sinh viên mới được tạo nhóm.');
        $groupCode = validateGroupText($body, 'group_code', 30, true);
        $groupName = validateGroupText($body, 'group_name', 150, true);
        $description = validateGroupText($body, 'description', 65535, false);
        $roundId = positiveId($body['project_round_id'] ?? null, 'project_round_id');
        $requestedRound = queryStatement(
            $pdo,
            "SELECT id FROM project_rounds
             WHERE id = ? AND status IN ('open', 'in_progress')
               AND (end_date IS NULL OR end_date > CURDATE())",
            [$roundId]
        )->fetchColumn();
        requireValue(
            $requestedRound !== false,
            409,
            'Đợt đồ án đã đóng đăng ký hoặc không còn mở. Vui lòng chọn đợt khác.'
        );
        $roundId = (int) $requestedRound;

        $pdo->beginTransaction();
        $statement = queryStatement(
            $pdo,
            'SELECT role, account_status, full_name, student_code FROM users WHERE id = ? FOR UPDATE',
            [$actor['id']]
        );
        $creator = $statement->fetch(PDO::FETCH_ASSOC);
        requireValue(
            $creator !== false && $creator['account_status'] === 'active',
            401,
            'Tài khoản không tồn tại hoặc đã bị khóa.'
        );
        requireValue(
            in_array($creator['role'], ['student', 'team_leader'], true),
            403,
            'Chỉ sinh viên mới được tạo nhóm.'
        );

        $statement = queryStatement(
            $pdo,
            "SELECT id, round_code, round_name, end_date
             FROM project_rounds
             WHERE id = ? AND status IN ('open', 'in_progress')
               AND (end_date IS NULL OR end_date > CURDATE()) FOR UPDATE",
            [$roundId]
        );
        $round = $statement->fetch(PDO::FETCH_ASSOC);
        requireValue(
            $round !== false,
            409,
            'Đợt đồ án đã đóng đăng ký hoặc không còn mở.'
        );

        $statement = queryStatement($pdo, "SELECT sg.group_name
             FROM student_groups sg
             WHERE sg.project_round_id = ?
               AND sg.status IN ('forming', 'active')
               AND (
                   sg.leader_user_id = ?
                   OR EXISTS (
                       SELECT 1 FROM group_members gm
                       WHERE gm.group_id = sg.id
                         AND gm.user_id = ?
                         AND gm.status = 'active'
                   )
               )
             LIMIT 1", [$roundId, $actor['id'], $actor['id']]);
        $existingGroup = $statement->fetchColumn();
        if ($existingGroup !== false) {
            requireValue(
                false,
                409,
                'Bạn đã thuộc nhóm "' . $existingGroup . '" trong đợt đồ án này. Vui lòng rời nhóm hiện tại trước khi tạo nhóm mới.'
            );
        }

        $statement = queryStatement($pdo, 'SELECT 1 FROM student_groups WHERE project_round_id = ? AND group_code = ?', [$roundId, $groupCode]);
        requireValue($statement->fetchColumn() === false, 409, 'Mã nhóm đã được sử dụng trong đợt đồ án này.');

        queryStatement(
            $pdo,
            "UPDATE users SET role = 'team_leader' WHERE id = ? AND role = 'student'",
            [$actor['id']]
        );

        $statement = queryStatement($pdo, "INSERT INTO student_groups
                (group_code, group_name, description, project_round_id, leader_user_id, created_by)
             VALUES (?, ?, ?, ?, ?, ?)", [$groupCode, $groupName, $description, $roundId, $actor['id'], $actor['id']]);
        $groupId = (int) $pdo->lastInsertId();
        $pdo->commit();
        respond(201, ['message' => 'Tạo nhóm thành công.', 'data' => ['id' => $groupId]]);
    }

    if ($method === 'PATCH' && $action === 'update') {
        $groupId = positiveId($body['id'] ?? null, 'id');
        $group = getGroup($pdo, $groupId);
        requireGroupManager($group, $actor);
        requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Không thể sửa nhóm đã kết thúc hoặc giải tán.');

        $updates = [];
        $params = [];
        foreach (['group_code' => 30, 'group_name' => 150, 'description' => 65535] as $field => $maxLength) {
            if (array_key_exists($field, $body)) {
                $value = validateGroupText($body, $field, $maxLength, $field !== 'description');
                $updates[] = "$field = ?";
                $params[] = $value;
            }
        }
        requireValue($updates !== [], 400, 'Không có trường nào để cập nhật.');
        $params[] = $groupId;
        $statement = queryStatement($pdo, 'UPDATE student_groups SET ' . implode(', ', $updates) . ' WHERE id = ?', $params);
        respond(200, ['message' => 'Cập nhật nhóm thành công.']);
    }

    if ($method === 'POST' && $action === 'add_member') {
        $groupId = positiveId($body['group_id'] ?? null, 'group_id');
        $memberId = positiveId($body['user_id'] ?? null, 'user_id');
        $pdo->beginTransaction();
        $group = getGroup($pdo, $groupId, true);
        requireGroupManager($group, $actor);
        requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Nhóm không còn nhận thành viên.');
        requireGroupRegistrationOpen($pdo, $group);

        $statement = queryStatement($pdo, 'SELECT pr.max_members,
                    (SELECT COUNT(*) FROM group_members gm
                     WHERE gm.group_id = ? AND gm.status = \'active\') AS active_member_count
             FROM project_rounds pr WHERE pr.id = ?', [$groupId, $group['project_round_id']]);
        $capacity = $statement->fetch();
        requireValue($capacity !== false, 409, 'Đợt đồ án của nhóm không còn tồn tại.');
        requireValue(
            (int) $capacity['active_member_count'] < (int) $capacity['max_members'],
            409,
            'Nhóm đã đạt số lượng thành viên tối đa.'
        );

        $statement = queryStatement($pdo, "SELECT 1 FROM users
             WHERE id = ? AND role IN ('student', 'team_leader') AND account_status = 'active'", [$memberId]);
        requireValue($statement->fetchColumn() !== false, 404, 'Không tìm thấy tài khoản sinh viên đang hoạt động.');

        $statement = queryStatement($pdo, "SELECT 1
             FROM group_members gm
             JOIN student_groups sg ON sg.id = gm.group_id
             WHERE gm.user_id = ?
               AND gm.status = 'active'
               AND gm.group_id <> ?
               AND sg.project_round_id = ?
               AND sg.status IN ('forming', 'active')", [$memberId, $groupId, $group['project_round_id']]);
        requireValue(
            $statement->fetchColumn() === false,
            409,
            'Sinh viên đã thuộc một nhóm khác trong đợt đồ án này.'
        );

        $statement = queryStatement($pdo, "SELECT id, status FROM group_members WHERE group_id = ? AND user_id = ?", [$groupId, $memberId]);
        $membership = $statement->fetch();

        if ($membership === false) {
            $statement = queryStatement($pdo, "INSERT INTO group_members (group_id, user_id, member_role, status)
                 VALUES (?, ?, 'member', 'active')", [$groupId, $memberId]);
        } else {
            requireValue($membership['status'] !== 'active', 409, 'Sinh viên đã là thành viên của nhóm.');
            $statement = queryStatement($pdo, "UPDATE group_members SET status = 'active', joined_at = CURRENT_TIMESTAMP,
                                          left_at = NULL, member_role = 'member'
                 WHERE id = ?", [$membership['id']]);
        }
        $pdo->commit();
        respond(201, ['message' => 'Thêm thành viên thành công.']);
    }

    if ($method === 'DELETE' && $action === 'remove_member') {
        $groupId = positiveId($body['group_id'] ?? null, 'group_id');
        $memberId = positiveId($body['user_id'] ?? null, 'user_id');
        $group = getGroup($pdo, $groupId);
        requireGroupManager($group, $actor);
        requireValue((int) $group['leader_user_id'] !== $memberId, 409, 'Hãy chuyển trưởng nhóm trước khi xóa thành viên này.');

        $statement = queryStatement($pdo, "UPDATE group_members
             SET status = 'removed', left_at = CURRENT_TIMESTAMP
             WHERE group_id = ? AND user_id = ? AND status = 'active'", [$groupId, $memberId]);
        requireValue($statement->rowCount() === 1, 404, 'Không tìm thấy thành viên đang hoạt động trong nhóm.');
        respond(200, ['message' => 'Đã xóa thành viên khỏi nhóm.']);
    }

    if ($method === 'PATCH' && $action === 'transfer_leader') {
        $groupId = positiveId($body['group_id'] ?? null, 'group_id');
        $newLeaderId = positiveId($body['user_id'] ?? null, 'user_id');

        $pdo->beginTransaction();
        $group = getGroup($pdo, $groupId, true);
        requireGroupManager($group, $actor);
        requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Không thể đổi trưởng nhóm đã kết thúc hoặc giải tán.');
        requireValue((int) $group['leader_user_id'] !== $newLeaderId, 400, 'Sinh viên này hiện đã là trưởng nhóm.');

        $statement = queryStatement($pdo, "SELECT id FROM group_members
             WHERE group_id = ? AND user_id = ? AND status = 'active' FOR UPDATE", [$groupId, $newLeaderId]);
        $newLeaderMembership = $statement->fetch();
        requireValue($newLeaderMembership !== false, 400, 'Trưởng nhóm mới phải là thành viên đang hoạt động.');

        $statement = queryStatement($pdo, "UPDATE group_members SET member_role = 'leader' WHERE id = ? AND status = 'active'", [$newLeaderMembership['id']]);
        requireValue($statement->rowCount() === 1, 409, 'Không thể cập nhật trưởng nhóm.');
        $statement = queryStatement($pdo, "UPDATE group_members SET member_role = 'member'
             WHERE group_id = ? AND user_id = ? AND member_role = 'leader' AND status = 'active'", [$groupId, $group['leader_user_id']]);
        $statement = queryStatement($pdo, "UPDATE student_groups SET leader_user_id = ? WHERE id = ?", [$newLeaderId, $groupId]);
        queryStatement($pdo, "UPDATE users SET role = 'team_leader'
             WHERE id = ? AND role = 'student' AND account_status = 'active'", [$newLeaderId]);
        $statement = queryStatement($pdo, "SELECT 1 FROM student_groups WHERE leader_user_id = ? AND status IN ('forming', 'active') LIMIT 1", [$group['leader_user_id']]);
        if ($statement->fetchColumn() === false) {
            queryStatement($pdo, "UPDATE users SET role = 'student'
                 WHERE id = ? AND role = 'team_leader' AND account_status = 'active'", [$group['leader_user_id']]);
        }
        $pdo->commit();
        respond(200, ['message' => 'Chuyển trưởng nhóm thành công.']);
    }

    if ($method === 'DELETE' && $action === 'leave_group') {
        $groupId = positiveId($body['group_id'] ?? null, 'group_id');

        $pdo->beginTransaction();
        $group = getGroup($pdo, $groupId, true);
        requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Không thể rời nhóm đã kết thúc hoặc giải tán.');
        requireValue(apiIsStudentRole($actor), 403, 'Chỉ sinh viên mới được rời khỏi nhóm.');
        requireValue((int) $group['leader_user_id'] !== (int) $actor['id'], 409, 'Trưởng nhóm không thể rời nhóm; hãy chuyển trưởng nhóm hoặc xóa nhóm.');

        $statement = queryStatement($pdo, "SELECT id FROM group_members
             WHERE group_id = ? AND user_id = ? AND status = 'active' FOR UPDATE", [$groupId, (int) $actor['id']]);
        $membership = $statement->fetch();
        requireValue($membership !== false, 404, 'Bạn không phải là thành viên đang hoạt động của nhóm.');

        $statement = queryStatement($pdo, "UPDATE group_members
             SET status = 'removed', left_at = CURRENT_TIMESTAMP
             WHERE id = ? AND status = 'active'", [$membership['id']]);
        requireValue($statement->rowCount() === 1, 409, 'Không thể rời khỏi nhóm.');

        $statement = queryStatement($pdo, "SELECT 1 FROM student_groups WHERE leader_user_id = ? AND status IN ('forming', 'active') LIMIT 1", [(int) $actor['id']]);
        if ($statement->fetchColumn() === false) {
            queryStatement($pdo, "UPDATE users SET role = 'student'
                 WHERE id = ? AND role = 'team_leader' AND account_status = 'active'", [(int) $actor['id']]);
        }
        $pdo->commit();
        respond(200, ['message' => 'Bạn đã rời khỏi nhóm.']);
    }

    if ($method === 'POST' && $action === 'activate') {
        $groupId = positiveId($body['group_id'] ?? null, 'group_id');

        $pdo->beginTransaction();
        $group = getGroup($pdo, $groupId, true);
        requireGroupManager($group, $actor);
        requireValue($group['status'] === 'forming', 409, 'Chỉ nhóm đang thành lập mới có thể được kích hoạt.');

        $statement = queryStatement($pdo, 'SELECT min_members FROM project_rounds WHERE id = ?', [$group['project_round_id']]);
        $limits = $statement->fetch();
        $statement = queryStatement($pdo, "SELECT COUNT(*) FROM group_members WHERE group_id = ? AND status = 'active'", [$groupId]);
        $memberCount = (int) $statement->fetchColumn();
        requireValue(
            $limits !== false && $memberCount >= (int) $limits['min_members'],
            409,
            'Nhóm chưa đủ số thành viên tối thiểu để kích hoạt.'
        );

        $statement = queryStatement($pdo, "UPDATE student_groups SET status = 'active' WHERE id = ?", [$groupId]);
        $pdo->commit();
        respond(200, ['message' => 'Kích hoạt nhóm thành công.']);
    }

    if ($method === 'DELETE' && $action === 'dissolve') {
        $groupId = positiveId($body['id'] ?? null, 'id');

        $pdo->beginTransaction();
        $group = getGroup($pdo, $groupId, true);
        requireGroupManager($group, $actor);
        requireValue(in_array($group['status'], ['forming', 'active'], true), 409, 'Chỉ nhóm đang thành lập hoặc hoạt động mới có thể giải tán.');

        queryStatement($pdo, "UPDATE users SET role = 'student'
             WHERE id = ? AND role = 'team_leader' AND account_status = 'active'
               AND NOT EXISTS (
                   SELECT 1 FROM student_groups other_group
                   WHERE other_group.leader_user_id = users.id
                     AND other_group.id <> ?
                     AND other_group.status IN ('forming', 'active')
               )",
            [(int) $group['leader_user_id'], $groupId]);
        $statement = queryStatement($pdo, 'DELETE FROM student_groups WHERE id = ?', [$groupId]);
        requireValue($statement->rowCount() === 1, 409, 'Không thể xóa nhóm khỏi cơ sở dữ liệu.');
        $pdo->commit();
        respond(200, ['message' => 'Đã xóa nhóm và dữ liệu liên quan khỏi cơ sở dữ liệu.']);
    }

    throw new ApiException(404, 'Không tìm thấy thao tác API.');
} catch (ApiException $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    respond($exception->httpStatus, ['error' => $exception->getMessage()]);
} catch (PDOException $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($exception->getMessage());

    $sqlState = (string) $exception->getCode();
    if ($sqlState === '23000') {
        if (($exception->errorInfo[1] ?? null) === 1062) {
            respond(409, ['error' => 'Sinh viên đã có bản ghi thành viên trong nhóm này. Tải lại trang để kiểm tra.']);
        }
        respond(409, ['error' => 'Dữ liệu vi phạm ràng buộc hoặc quy tắc nghiệp vụ của cơ sở dữ liệu.']);
    }
    if ($sqlState === '45000') {
        $triggerMessages = [
            'Chi tai khoan sinh vien moi duoc tham gia nhom' => 'Chỉ tài khoản sinh viên mới được tham gia nhóm.',
            'Nhom da dat so luong thanh vien toi da' => 'Nhóm đã đạt số lượng thành viên tối đa.',
            'Sinh vien da thuoc mot nhom khac trong dot do an nay' => 'Bạn đã thuộc một nhóm khác trong đợt đồ án này.',
            'Nhom khong ton tai hoac khong con nhan thanh vien' => 'Nhóm không tồn tại hoặc không còn nhận thành viên.',
            'Khong the roi hoac ha quyen truong nhom truoc khi chuyen quyen' => 'Không thể rời hoặc hạ quyền trưởng nhóm trước khi chuyển quyền cho thành viên khác.',
            'Khong the xoa thanh vien dang la truong nhom' => 'Không thể xóa thành viên đang là trưởng nhóm. Hãy chuyển quyền trưởng nhóm trước.',
            'Truong nhom phai la thanh vien dang hoat dong' => 'Trưởng nhóm phải là thành viên đang hoạt động.',
            'Moi giang vien chi duoc phan cong toi da 3 nhom' => 'Mỗi giảng viên chỉ được phân công tối đa 3 nhóm.',
        ];
        $triggerMessage = $exception->errorInfo[2] ?? '';
        respond(409, [
            'error' => $triggerMessages[$triggerMessage]
                ?? 'Không thể thay đổi thành viên do quy tắc nghiệp vụ của nhóm.',
        ]);
    }
    if ($sqlState === '42S02') {
        respond(500, ['error' => 'Thiếu bảng phân công giảng viên. Hãy import phan_cong_giang_vien.sql trước.']);
    }
    respond(500, ['error' => 'Lỗi cơ sở dữ liệu. Vui lòng thử lại sau.']);
} catch (Throwable $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($exception->getMessage());
    respond(500, ['error' => 'Đã xảy ra lỗi máy chủ. Vui lòng thử lại sau.']);
}
