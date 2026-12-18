<?php
declare(strict_types=1);

/** Trích xuất hostname (bỏ cổng) từ HTTP_HOST để tạo domain hợp lệ cho email và EHLO. */
function mailExtractHostname(string $rawHost, string $fallback = 'eduprojecthub.io.vn'): string
{
    $trimmed = trim($rawHost);
    if ($trimmed === '') {
        return $fallback;
    }
    if (str_starts_with($trimmed, '[')) {
        $endBracket = strpos($trimmed, ']');
        $hostOnly = $endBracket !== false ? substr($trimmed, 1, $endBracket - 1) : $trimmed;
    } else {
        $hostOnly = explode(':', $trimmed, 2)[0];
    }
    $clean = preg_replace('/[^a-zA-Z0-9.-]/', '', $hostOnly);
    return is_string($clean) && $clean !== '' ? $clean : $fallback;
}

/** Tự nhận diện URL giao diện đang chạy ở local nếu chưa cấu hình APP_URL riêng. */
function mailResolveAppUrl(string $configuredUrl): string
{
    $envUrl = trim((string) getenv('APP_URL'));
    if ($envUrl !== '') {
        return rtrim($envUrl, '/');
    }

    $trimmed = trim($configuredUrl);
    $isDefaultProd = $trimmed === '' || $trimmed === 'https://eduprojecthub.io.vn';
    if (!$isDefaultProd) {
        return rtrim($trimmed, '/');
    }

    $httpHost = mailExtractHostname((string) ($_SERVER['HTTP_HOST'] ?? ''), '');
    if (in_array(strtolower($httpHost), ['localhost', '127.0.0.1'], true)) {
        $origin = trim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
        if ($origin !== '' && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i', $origin) === 1) {
            return rtrim($origin, '/');
        }
        $referer = trim((string) ($_SERVER['HTTP_REFERER'] ?? ''));
        if ($referer !== '' && preg_match('#^(https?://(localhost|127\.0\.0\.1)(:\d+)?)#i', $referer, $matches) === 1) {
            $base = $matches[1];
            if (str_contains($referer, '/EduProjectHub/Code/frontend/dist')) {
                return $base . '/EduProjectHub/Code/frontend/dist';
            }
            return $base;
        }
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $rawHost = trim((string) ($_SERVER['HTTP_HOST'] ?? 'localhost'));
        return $scheme . '://' . $rawHost . '/EduProjectHub/Code/frontend/dist';
    }

    return 'https://eduprojecthub.io.vn';
}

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
    $envEncryption = getenv('MAIL_ENCRYPTION');
    $encryption = strtolower(trim((string) ($envEncryption !== false && $envEncryption !== '' ? $envEncryption : ($mail['encryption'] ?? ''))));
    $portValue = getenv('MAIL_PORT') ?: ($mail['port'] ?? ($encryption === 'ssl' ? 465 : 587));
    $port = (int) $portValue;
    $resolvedPort = $port > 0 ? $port : 587;

    // Tự điều chỉnh encryption khi người dùng đổi port 465 hoặc port test local 1025 mà giữ mặc định trong local.php.
    if ($envEncryption === false || trim((string) $envEncryption) === '') {
        if ($resolvedPort === 465 && $encryption === 'tls') {
            $encryption = 'ssl';
        } elseif ($resolvedPort === 1025 && in_array(strtolower($host), ['localhost', '127.0.0.1'], true) && $encryption === 'tls') {
            $encryption = 'none';
        }
    }

    $username = trim((string) (getenv('MAIL_USERNAME') ?: ($mail['username'] ?? '')));
    $password = (string) (getenv('MAIL_PASSWORD') ?: ($mail['password'] ?? ''));

    $serverHost = mailExtractHostname((string) ($_SERVER['HTTP_HOST'] ?? ''), 'eduprojecthub.io.vn');
    if (in_array(strtolower($serverHost), ['localhost', '127.0.0.1', 'eduprojecthub.io.vn'], true) && $serverHost !== 'eduprojecthub.io.vn') {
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

    $appUrl = mailResolveAppUrl((string) ($mail['app_url'] ?? ''));

    return [
        'host' => $host,
        'port' => $resolvedPort,
        'encryption' => in_array($encryption, ['ssl', 'tls', 'none', ''], true) ? $encryption : '',
        'username' => $username,
        'password' => $password,
        'from_address' => mailStripHeaderBreak($fromAddress),
        'from_name' => mailStripHeaderBreak($fromName),
        'app_url' => $appUrl,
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
    $fromDomain = explode('@', $config['from_address'])[1] ?? 'eduprojecthub.io.vn';
    $messageId = '<' . bin2hex(random_bytes(16)) . '@' . $fromDomain . '>';

    $headers = [
        'From: ' . $encodedFrom,
        'Reply-To: ' . $config['from_address'],
        'Message-ID: ' . $messageId,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        'X-Mailer: EduProjectHub',
    ];

    if ($config['host'] === '') {
        $isWindowsLocalDefault = PHP_OS_FAMILY === 'Windows'
            && strtolower(trim((string) ini_get('SMTP'))) === 'localhost'
            && trim((string) ini_get('sendmail_path')) === '';
        if ($isWindowsLocalDefault) {
            return [
                'sent' => false,
                'error' => 'Chưa cấu hình SMTP trong Code/Backend/config/local.php (hoặc biến môi trường MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD) nên máy chủ local chưa gửi được email.',
            ];
        }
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
        return ['sent' => false, 'error' => 'Không kết nối được tới máy chủ SMTP (' . $config['host'] . ':' . $config['port'] . ').'];
    }

    stream_set_timeout($socket, 15);
    try {
        $ehloHost = mailExtractHostname((string) ($_SERVER['HTTP_HOST'] ?? ''), 'localhost');
        mailSmtpExpect($socket, [220]);
        $ehloResponse = mailSmtpCommand($socket, 'EHLO ' . $ehloHost, [250]);

        if ($config['encryption'] === 'tls') {
            mailSmtpCommand($socket, 'STARTTLS', [220]);
            $cryptoMethod = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
            if (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')) {
                $cryptoMethod |= STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
            }
            if (!@stream_socket_enable_crypto($socket, true, $cryptoMethod)) {
                throw new RuntimeException('Không thể khởi tạo kết nối TLS với máy chủ SMTP.');
            }
            $ehloResponse = mailSmtpCommand($socket, 'EHLO ' . $ehloHost, [250]);
        }

        if ($config['username'] !== '') {
            $supportsLogin = stripos($ehloResponse, 'AUTH') === false || preg_match('/\bLOGIN\b/i', $ehloResponse) === 1;
            $supportsPlain = preg_match('/\bPLAIN\b/i', $ehloResponse) === 1;
            if ($supportsLogin) {
                mailSmtpCommand($socket, 'AUTH LOGIN', [334]);
                mailSmtpCommand($socket, base64_encode($config['username']), [334]);
                mailSmtpCommand($socket, base64_encode($config['password']), [235]);
            } elseif ($supportsPlain) {
                $plainToken = base64_encode("\0" . $config['username'] . "\0" . $config['password']);
                mailSmtpCommand($socket, 'AUTH PLAIN ' . $plainToken, [235]);
            } else {
                mailSmtpCommand($socket, 'AUTH LOGIN', [334]);
                mailSmtpCommand($socket, base64_encode($config['username']), [334]);
                mailSmtpCommand($socket, base64_encode($config['password']), [235]);
            }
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
