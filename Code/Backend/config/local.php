<?php
// Dán Gemini API key vào 'gemini_api_key' (lấy tại https://aistudio.google.com/api-keys).
// Sau khi pull, chạy một lần để Git không bao giờ commit key của bạn:
//   git update-index --skip-worktree Code/Backend/config/local.php
// Hoặc đặt biến môi trường GEMINI_API_KEY cho Apache (ưu tiên cao hơn file này).
return [
    'gemini_api_key' => getenv('GEMINI_API_KEY'),
    'gemini_model' => 'gemini-3.5-flash-lite',
    // Cấu hình SMTP gửi email khi reset mật khẩu (để trống host nếu dùng hàm mail() mặc định của hosting).
    'mail' => [
        'host' => getenv('MAIL_HOST') ?: '',
        'port' => getenv('MAIL_PORT') ?: 587,
        'encryption' => getenv('MAIL_ENCRYPTION') ?: 'tls',
        'username' => getenv('MAIL_USERNAME') ?: '',
        'password' => getenv('MAIL_PASSWORD') ?: '',
        'from_address' => getenv('MAIL_FROM_ADDRESS') ?: 'no-reply@eduprojecthub.local',
        'from_name' => getenv('MAIL_FROM_NAME') ?: 'EduProjectHub',
        'app_url' => getenv('APP_URL') ?: 'http://localhost/EduProjectHub/Code/frontend/dist',
    ],
];
    