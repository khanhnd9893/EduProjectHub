<?php
declare(strict_types=1);

/** Đọc cấu hình gửi email từ biến môi trường hoặc config/local.php. */
function mailConfig(): array
{
    $local = [];
    $file = __DIR__ . '/config/local.php';
    if (is_file($file)) {
        $loaded = require $file;
        $local = is_array($loaded) ? $loaded : [];
    }
    $mail = is_array($local['mail'] ?? null) ? $local['mail'] : [];

    $host = trim((string) (getenv('MAIL_HOST') ?: ($mail['host'] ?? '')));
    $encryption = strtolower(trim((string) (getenv('MAIL_ENCRYPTION') ?: ($mail['encryption'] ?? ''))));
    $portValue = getenv('MAIL_PORT') ?: ($mail['port'] ?? ($encryption === 'ssl' ? 465 : 587));
    $port = (int) $portValue;
    $username = trim((string) (getenv('MAIL_USERNAME') ?: ($mail['username'] ?? '')));
    $password = (string) (getenv('MAIL_PASSWORD') ?: ($mail['password'] ?? ''));

    $serverHost = preg_replace('/[^a-zA-Z0-9.-]/', '', (string) ($_SERVER['HTTP_HOST'] ?? 'eduprojecthub.io.vn'));
    if ($serverHost === '' || $serverHost === 'localhost') {
        $serverHost = 'eduprojecthub.io.vn';
    }
    $defaultFrom = filter_var($username, FILTER_VALIDATE_EMAIL) !== false
        ? $username
        : 'no-reply@' . $serverHost;
    $fromAddress = trim((string) (getenv('MAIL_FROM_ADDRESS') ?: ($mail['from_address'] ?? $defaultFrom)));
    if (filter_var($fromAddress, FILTER_VALIDATE_EMAIL) === false) {
        $fromAddress = $defaultFrom;
    }

    $fromName = trim((string) (getenv('MAIL_FROM_NAME') ?: ($mail['from_name'] ?? 'EduProjectHub')));
    if ($fromName === '') {
        $fromName = 'EduProjectHub';
    }

    $appUrl = trim((string) (getenv('APP_URL') ?: ($mail['app_url'] ?? 'https://eduprojecthub.io.vn')));
    if ($appUrl === '') {
        $appUrl = 'https://eduprojecthub.io.vn';
    }

    return [
        'host' => $host,
        'port' => $port > 0 ? $port : 587,
        'encryption' => in_array($encryption, ['ssl', 'tls', 'none', ''], true) ? $encryption : '',
        'username' => $username,
        'password' => $password,
        'from_address' => mailStripHeaderBreak($fromAddress),
        'from_name' => mailStripHeaderBreak($fromName),
        'app_url' => rtrim($appUrl, '/'),
    ];
}

/** Loại bỏ ký tự xuống dòng khỏi các trường header để tránh email header injection. */
function mailStripHeaderBreak(string $value): string
{
    return trim(str_replace(["\r", "\n", "\0"], '', $value));
}

/** Mã hóa chuỗi UTF-8 theo chuẩn MIME Base64 cho Subject và tên người gửi. */
function mailEncodeHeaderText(string $value): string
{
    $clean = mailStripHeaderBreak($value);
    return '=?UTF-8?B?' . base64_encode($clean) . '?=';
}

/** Đọc một phản hồi SMTP (hỗ trợ phản hồi nhiều dòng) và kiểm tra mã trạng thái mong đợi. */
function mailSmtpExpect($socket, array $expectedCodes): string
{
    $response = '';
    while (($line = fgets($socket, 2048)) !== false) {
        $response .= $line;
        if (preg_match('/^\d{3} /', $line) === 1) {
            break;
        }
    }
    if ($response === '') {
        throw new RuntimeException('Máy chủ SMTP không phản hồi.');
    }
    $code = (int) substr($response, 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException('Lỗi SMTP (' . $code . '): ' . trim($response));
    }
    return $response;
}

/** Gửi lệnh SMTP và kiểm tra mã phản hồi trả về. */
function mailSmtpCommand($socket, string $command, array $expectedCodes): string
{
    if (fwrite($socket, $command . "\r\n") === false) {
        throw new RuntimeException('Không thể gửi dữ liệu tới máy chủ SMTP.');
    }
    return mailSmtpExpect($socket, $expectedCodes);
}

/**
 * Gửi email UTF-8 qua SMTP (hỗ trợ SSL/TLS và AUTH LOGIN) hoặc fallback sang hàm mail() của PHP.
 *
 * @return array{sent: bool, error: ?string}
 */
function mailSend(string $toAddress, string $subject, string $bodyText): array
{
    $to = mailStripHeaderBreak($toAddress);
    if (filter_var($to, FILTER_VALIDATE_EMAIL) === false) {
        return ['sent' => false, 'error' => 'Địa chỉ email người nhận không hợp lệ.'];
    }

    $config = mailConfig();
    $encodedSubject = mailEncodeHeaderText($subject);
    $encodedFrom = mailEncodeHeaderText($config['from_name']) . ' <' . $config['from_address'] . '>';
    $encodedBody = chunk_split(base64_encode(str_replace(["\r\n", "\r"], "\n", $bodyText)));

    $headers = [
        'From: ' . $encodedFrom,
        'Reply-To: ' . $config['from_address'],
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        'X-Mailer: EduProjectHub',
    ];

    if ($config['host'] === '') {
        if (!function_exists('mail')) {
            return ['sent' => false, 'error' => 'PHP chưa bật hàm mail() và chưa cấu hình SMTP.'];
        }
        $headersString = implode("\r\n", $headers);
        $sent = @mail($to, $encodedSubject, $encodedBody, $headersString, '-f' . $config['from_address']);
        if (!$sent) {
            $sent = @mail($to, $encodedSubject, $encodedBody, $headersString);
        }
        if ($sent) {
            return ['sent' => true, 'error' => null];
        }
        $lastError = error_get_last();
        return [
            'sent' => false,
            'error' => $lastError['message'] ?? 'Máy chủ chưa cấu hình dịch vụ gửi email (sendmail/SMTP).',
        ];
    }

    $scheme = $config['encryption'] === 'ssl' ? 'ssl://' : 'tcp://';
    $remote = $scheme . $config['host'] . ':' . $config['port'];
    $socket = @stream_socket_client($remote, $errno, $errstr, 15);
    if ($socket === false) {
        error_log("SMTP connect error ($errno): $errstr");
        return ['sent' => false, 'error' => 'Không kết nối được tới máy chủ SMTP.'];
    }

    stream_set_timeout($socket, 15);
    try {
        $ehloHost = preg_replace('/[^a-zA-Z0-9.-]/', '', (string) ($_SERVER['HTTP_HOST'] ?? 'localhost')) ?: 'localhost';
        mailSmtpExpect($socket, [220]);
        mailSmtpCommand($socket, 'EHLO ' . $ehloHost, [250]);

        if ($config['encryption'] === 'tls') {
            mailSmtpCommand($socket, 'STARTTLS', [220]);
            if (!@stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('Không thể khởi tạo kết nối TLS với máy chủ SMTP.');
            }
            mailSmtpCommand($socket, 'EHLO ' . $ehloHost, [250]);
        }

        if ($config['username'] !== '') {
            mailSmtpCommand($socket, 'AUTH LOGIN', [334]);
            mailSmtpCommand($socket, base64_encode($config['username']), [334]);
            mailSmtpCommand($socket, base64_encode($config['password']), [235]);
        }

        mailSmtpCommand($socket, 'MAIL FROM:<' . $config['from_address'] . '>', [250]);
        mailSmtpCommand($socket, 'RCPT TO:<' . $to . '>', [250, 251]);
        mailSmtpCommand($socket, 'DATA', [354]);

        $messageLines = array_merge(
            [
                'Date: ' . date(DATE_RFC2822),
                'To: <' . $to . '>',
                'Subject: ' . $encodedSubject,
            ],
            $headers,
            ['', $encodedBody]
        );
        $rawMessage = implode("\r\n", $messageLines);
        $rawMessage = preg_replace('/^\./m', '..', str_replace(["\r\n", "\r"], "\n", $rawMessage));
        $rawMessage = str_replace("\n", "\r\n", (string) $rawMessage);
        mailSmtpCommand($socket, $rawMessage . "\r\n.", [250]);
        @fwrite($socket, "QUIT\r\n");
        fclose($socket);
        return ['sent' => true, 'error' => null];
    } catch (Throwable $exception) {
        error_log('SMTP send error: ' . $exception->getMessage());
        if (is_resource($socket)) {
            fclose($socket);
        }
        return ['sent' => false, 'error' => $exception->getMessage()];
    }
}
