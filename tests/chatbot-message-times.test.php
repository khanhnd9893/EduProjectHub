<?php
declare(strict_types=1);

require_once __DIR__ . '/../Code/Backend/database.php';
require_once __DIR__ . '/../Code/Backend/chatbot_message_times.php';

date_default_timezone_set('UTC');
$conn->exec("SET time_zone = '+07:00'");
$conn->exec('CREATE TEMPORARY TABLE chat_messages (id INT PRIMARY KEY, created_at TIMESTAMP NOT NULL)');
$conn->exec("INSERT INTO chat_messages VALUES (1, '2026-12-02 20:30:00'), (2, '2026-12-02 20:30:01')");

$times = chatbotMessageTimes($conn, 1, 2);
if ($times[1] !== '2026-12-02 20:30:00' || $times[2] !== '2026-12-02 20:30:01') {
    throw new RuntimeException('Thời gian trả về không khớp với tin nhắn đã lưu.');
}

try {
    chatbotMessageTimes($conn, 1, 3);
    throw new RuntimeException('Thiếu tin nhắn nhưng không báo lỗi.');
} catch (LogicException $exception) {
    if ($exception->getMessage() !== 'Không tìm thấy thời gian của tin nhắn vừa lưu.') {
        throw $exception;
    }
}

echo "Chatbot message time tests passed.\n";
