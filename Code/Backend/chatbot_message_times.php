<?php
declare(strict_types=1);

function chatbotMessageTimes(PDO $pdo, int $userMessageId, int $assistantMessageId): array
{
    $statement = $pdo->prepare('SELECT id, created_at FROM chat_messages WHERE id IN (?, ?)');
    $statement->execute([$userMessageId, $assistantMessageId]);
    $times = $statement->fetchAll(PDO::FETCH_KEY_PAIR);
    if (!isset($times[$userMessageId], $times[$assistantMessageId])) {
        throw new LogicException('Không tìm thấy thời gian của tin nhắn vừa lưu.');
    }
    return $times;
}
