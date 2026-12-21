# 🎓 HỆ THỐNG QUẢN LÝ ĐỒ ÁN SINH VIÊN KẾT HỢP CHATBOT

**Student Project Management System with Chatbot (`EduProjectHub`)**

Hệ thống quản lý đồ án sinh viên là ứng dụng web sử dụng giao diện **React 19 + Vite 8** và backend **PHP 8.x + MySQL/MariaDB**. Hệ thống hỗ trợ các luồng nghiệp vụ cốt lõi: đăng nhập 3 cổng theo vai trò, hồ sơ cá nhân (kèm tải ảnh đại diện), quản lý tài khoản (kèm reset mật khẩu gửi qua email SMTP), quản lý đợt đồ án, quản lý/gợi ý/đăng ký đề tài, thành lập nhóm, phân công giảng viên ngẫu nhiên, giao/sửa nhiệm vụ, theo dõi tiến độ, nộp báo cáo kèm lịch hạn nộp, nhận xét/chấm điểm và phản hồi hai chiều, thông báo, dashboard theo vai trò và chatbot trợ lý tích hợp **Google Gemini API** dựa trên FAQ. Phần hội đồng và lịch bảo vệ đã có API backend ([defense.php](Code/Backend/defense.php)); giao diện quản trị hội đồng/lịch bảo vệ riêng và quản trị FAQ chưa được gắn route.

---

## 📌 MỤC LỤC

- [1. Giới thiệu dự án](#muc-1)
- [2. Lý do chọn đề tài](#muc-2)
- [3. Mục tiêu dự án](#muc-3)
- [4. Phạm vi dự án](#muc-4)
- [5. Đối tượng sử dụng và phân quyền](#muc-5)
- [6. Chức năng hệ thống](#muc-6)
- [7. Công nghệ sử dụng](#muc-7)
- [8. Kiến trúc hệ thống](#muc-8)
- [9. Cấu trúc thư mục](#muc-9)
- [10. Thiết kế cơ sở dữ liệu](#muc-10)
- [11. Quy trình nghiệp vụ](#muc-11)
- [12. Bảo mật hệ thống](#muc-12)
- [13. Cài đặt và chạy dự án](#muc-13)
- [14. Kiểm thử](#muc-14)
- [15. Lộ trình và trạng thái dự án](#muc-15)
- [16. Hướng dẫn đóng góp](#muc-16)
- [17. Tác giả](#muc-17)
- [18. Giấy phép](#muc-18)

---

<a id="muc-1"></a>

## 📖 1. GIỚI THIỆU DỰ ÁN

Trong quá trình đào tạo tại các trường đại học, việc quản lý đồ án sinh viên liên quan đến nhiều nghiệp vụ như quản lý đợt đồ án, đề tài, thành lập nhóm, phân công giảng viên hướng dẫn, giao nhiệm vụ, theo dõi tiến độ, nộp/nhận xét báo cáo và đánh giá kết quả.

**EduProjectHub** tập trung toàn bộ các nghiệp vụ này vào một nền tảng web thống nhất với 5 vai trò: **Quản trị viên (`admin`)**, **Người đào tạo (`training_manager`)**, **Giảng viên (`lecturer`)**, **Trưởng nhóm (`team_leader`)** và **Sinh viên (`student`)**. Mọi quyền truy cập được xác thực ở backend từ phiên đăng nhập và cơ sở dữ liệu; quyền trưởng nhóm chỉ áp dụng cho đúng nhóm mà tài khoản đang phụ trách (`student_groups.leader_user_id`).

### Thông tin dự án

| Thuộc tính | Nội dung |
|---|---|
| Tên dự án | Hệ thống quản lý đồ án sinh viên kết hợp Chatbot |
| Tên tiếng Anh | Student Project Management System with Chatbot |
| Loại dự án | Ứng dụng web |
| Lĩnh vực | Giáo dục, quản lý đào tạo |
| Backend | PHP 8.x (PDO + REST/JSON APIs, SMTP mailer) |
| Frontend | React 19, JavaScript/JSX, React Router 7, Axios, Inter Variable Font, CSS, Vite 8 |
| Cơ sở dữ liệu | MySQL / MariaDB (`utf8mb4`, `InnoDB`) |
| Môi trường phát triển | Visual Studio Code, XAMPP, Node.js |
| Quản lý mã nguồn | Git và GitHub |
| Ngôn ngữ giao diện | Tiếng Việt |
| Trạng thái | Đang hoàn thiện |

---

<a id="muc-2"></a>

## 🎯 2. LÝ DO CHỌN ĐỀ TÀI

- Thông tin đợt đồ án, đề tài, nhóm và tài liệu thường bị phân tán ở nhiều nơi.
- Sinh viên gặp khó khăn khi theo dõi hạn nhiệm vụ, hạn nộp báo cáo và phản hồi từ giảng viên.
- Giảng viên cần một nơi tập trung để theo dõi nhóm, giao/sửa nhiệm vụ, xem tiến độ và chấm điểm báo cáo.
- Quản trị viên cần quản lý tài khoản và tra cứu dữ liệu toàn hệ thống; người đào tạo cần công cụ điều phối đợt đồ án, đề tài, gợi ý đề tài, phân công giảng viên và lịch báo cáo.
- Chatbot giúp các vai trò tra cứu nhanh quy định, FAQ và thông tin đồ án trong phạm vi quyền được phép.

---

<a id="muc-3"></a>

## 🚀 3. MỤC TIÊU DỰ ÁN

- Đăng nhập bằng `username` qua 3 cổng riêng: sinh viên/trưởng nhóm (`/login`), giảng viên (`/lecturer-login`), quản trị viên/người đào tạo (`/admin-login`); từ chối đăng nhập sai cổng.
- Xem và cập nhật hồ sơ cá nhân, tải ảnh đại diện (JPEG/PNG/WebP tối đa 5 MB, 4096 × 4096 px) và đổi mật khẩu; mã sinh viên ở chế độ chỉ đọc.
- Quản trị viên tạo, tìm kiếm, lọc, cập nhật, khóa/mở khóa, xóa tài khoản (khi chưa có ràng buộc khóa ngoại) và đặt lại mật khẩu tạm thời (sinh ngẫu nhiên 12 ký tự và gửi qua email SMTP nếu đã cấu hình).
- Quản lý đợt đồ án (tạo, sửa, đóng/mở, xóa khi chưa có dữ liệu liên quan, tự động đóng đợt hết hạn).
- Quản lý đề tài đồ án, tìm kiếm, gợi ý đề tài từ trưởng nhóm, duyệt/từ chối gợi ý, tạo & tham gia đề tài trực tiếp, đăng ký/hủy đăng ký và lưu trữ đề tài nháp (`deleted`).
- Quản lý nhóm sinh viên: tạo nhóm, xin vào nhóm bằng mã nhóm, mời/duyệt thành viên (kèm `invite_code`, trong vòng 2 ngày kể từ lúc tạo nhóm), rời nhóm, chuyển trưởng nhóm (API), kích hoạt nhóm (API) và xóa nhóm.
- Phân công giảng viên hướng dẫn ngẫu nhiên theo giao dịch nguyên tử với giới hạn tối đa 3 nhóm cho mỗi giảng viên.
- Quản lý nhiệm vụ, theo dõi tiến độ theo nhóm/thành viên và cảnh báo quá hạn.
- Nộp báo cáo (PDF/DOC/DOCX/ZIP tối đa 100 MB kèm tùy chọn liên kết đính kèm), lịch hạn nộp, tải tệp đã nộp, nhận xét/chấm điểm (mỗi giảng viên một điểm/đợt, có thể sửa) và phản hồi hai chiều giữa sinh viên và giảng viên.
- Hệ thống thông báo theo sự kiện kèm chấm đỏ chưa đọc và chatbot trợ lý FAQ + Gemini AI.

---

<a id="muc-4"></a>

## 📋 4. PHẠM VI DỰ ÁN

### 4.1. Phạm vi chức năng trong repository

1. Xác thực 3 cổng, hồ sơ cá nhân (kèm upload avatar) và quản lý tài khoản (kèm gửi email mật khẩu tạm thời qua SMTP).
2. Quản lý đợt đồ án / học kỳ.
3. Quản lý đề tài, gợi ý đề tài và đăng ký/hủy đăng ký đề tài.
4. Quản lý nhóm sinh viên và phân công giảng viên hướng dẫn ngẫu nhiên.
5. Quản lý nhiệm vụ và theo dõi tiến độ.
6. Lịch báo cáo, nộp phiên bản tài liệu, tải tệp, nhận xét, phản hồi hai chiều và điểm trung bình báo cáo.
7. API quản lý hội đồng, lịch bảo vệ và điểm tổng kết ([defense.php](Code/Backend/defense.php)).
8. Thông báo trong hệ thống.
9. Chatbot trợ lý (FAQ + Gemini API + ngữ cảnh theo quyền người dùng + báo câu trả lời chưa đúng).
10. Dashboard tổng quan theo vai trò.

### 4.2. Môi trường triển khai

Ứng dụng chạy cục bộ qua XAMPP (Apache + MySQL/MariaDB + PHP 8.x có bật cURL) kết hợp Vite dev server hoặc bản build tĩnh `Code/frontend/dist/` phục vụ qua Apache. Chi tiết cấu hình xem tại [Code/frontend/README.md](Code/frontend/README.md).

### 4.3. Ngoài phạm vi hiện tại (hướng mở rộng)

- Giao diện React riêng cho quản lý hội đồng/lịch bảo vệ (`defense.php`) và quản trị FAQ (`chatbot.php`).
- Ứng dụng di động độc lập, tích hợp chữ ký số hoặc LMS.
- Chatbot đọc trực tiếp nội dung tệp báo cáo tải lên (RAG trên PDF/DOCX).
- Nhật ký hoạt động quản trị (`audit_logs`), cấu hình hệ thống động và sao lưu/khôi phục trực tiếp trên web.

---

<a id="muc-5"></a>

## 👥 5. ĐỐI TƯỢNG SỬ DỤNG VÀ PHÂN QUYỀN

Mọi quyền hạn đều được xác thực ở backend từ phiên đăng nhập và truy vấn trực tiếp bảng `users` / quyền sở hữu nhóm; route check ở frontend chỉ phục vụ điều hướng.

### 5.1. Quản trị viên — `admin`

- Đăng nhập qua `/admin-login`, đăng xuất, cập nhật hồ sơ/avatar và đổi mật khẩu.
- Quản lý tài khoản (`users.php`): tạo, tìm kiếm/lọc, cập nhật thông tin/vai trò, khóa/mở khóa, đặt lại mật khẩu tạm thời (kèm gửi email qua `mail_service.php`) và xóa tài khoản chưa phát sinh dữ liệu liên quan.
- Xem toàn bộ nhóm (kể cả trạng thái `dissolved` nếu có), đợt đồ án, đề tài (kể cả đề tài đã lưu trữ `deleted`), đăng ký đề tài, nhiệm vụ, tiến độ, báo cáo, điểm và FAQ ở chế độ **chỉ đọc**.

### 5.2. Người đào tạo — `training_manager`

- Đăng nhập qua `/admin-login`, đăng xuất, cập nhật hồ sơ/avatar và đổi mật khẩu.
- Tạo, cập nhật, đóng/mở và xóa (khi chưa có dữ liệu liên quan) đợt đồ án. Khi đóng đợt, backend từ chối nếu còn đăng ký đề tài `pending` hoặc còn nhóm `forming`/`active` chưa có điểm bảo vệ công bố (`final_grades.status = 'published'`).
- Tạo, cập nhật, lưu trữ đề tài `draft` chưa có đăng ký, phân công giảng viên phụ trách đề tài và duyệt/từ chối gợi ý đề tài từ trưởng nhóm (`review_suggestion`).
- Xem toàn bộ nhóm và phân công giảng viên hướng dẫn ngẫu nhiên (`assign_lecturers_random`, tối đa 3 nhóm/giảng viên).
- Xem nhiệm vụ/tiến độ và **xóa nhiệm vụ** (`tasks.php?action=delete`, với nhóm chưa giải tán); chỉnh sửa đợt báo cáo đã được giảng viên tạo (không tạo đợt báo cáo).
- Quản lý hội đồng, lịch bảo vệ và điểm tổng kết qua API [defense.php](Code/Backend/defense.php).

### 5.3. Giảng viên — `lecturer`

- Đăng nhập qua `/lecturer-login`, đăng xuất, cập nhật hồ sơ/avatar và đổi mật khẩu.
- Xem toàn bộ nhóm ở chế độ chỉ đọc; tại **Tổng quan**, **Nhiệm vụ**, **Tiến độ**, **Báo cáo** chỉ truy cập các nhóm được phân công hướng dẫn.
- Tạo và chỉnh sửa nhiệm vụ cho nhóm được phân công (không xóa/hủy nhiệm vụ hoặc đổi trạng thái).
- Tạo đợt báo cáo cho nhóm được phân công, tải tệp đã nộp, gửi nhận xét, nhập một điểm cho mỗi đợt báo cáo (0–10), sửa điểm của chính mình và trả lời phản hồi của sinh viên.
- Tham gia hội đồng và chấm điểm bảo vệ qua API [defense.php](Code/Backend/defense.php); quản lý FAQ chatbot qua API [chatbot.php](Code/Backend/chatbot.php).

### 5.4. Sinh viên — `student`

- Đăng nhập qua `/login`, đăng xuất, cập nhật hồ sơ/avatar và đổi mật khẩu.
- Xem đề tài đang mở; tạo nhóm mới (tài khoản tự động nâng thành `team_leader`), xin vào nhóm bằng mã nhóm (`group_code`), phản hồi lời mời và rời nhóm.
- Xem nhiệm vụ/tiến độ của nhóm mình; cập nhật trạng thái nhiệm vụ được giao cho bản thân (`todo`, `in_progress`, `completed`).
- Xem lịch/danh sách báo cáo, nộp tệp báo cáo kèm liên kết đính kèm tùy chọn, tải tệp đã nộp, phản hồi nhận xét của giảng viên và xem điểm trung bình báo cáo tại `/reports?tab=grades`.
- Xem thông báo cá nhân và sử dụng chatbot trợ lý nổi.

### 5.5. Trưởng nhóm — `team_leader`

Kế thừa toàn bộ quyền của Sinh viên, đồng thời tại nhóm mình làm trưởng nhóm (`student_groups.leader_user_id`) có thể:

- Cập nhật thông tin nhóm, thêm/mời thành viên (trong vòng 2 ngày kể từ lúc tạo nhóm), duyệt/từ chối yêu cầu tham gia, xóa thành viên, chuyển quyền trưởng nhóm (API), kích hoạt nhóm (API) và xóa nhóm (`groups.php?action=dissolve`).
- Đăng ký đề tài, hủy đăng ký đề tài, gửi gợi ý đề tài cho người đào tạo (`intent: suggest`) hoặc tự tạo đề tài và tham gia ngay (`intent: create_and_join`).
- Tạo, chỉnh sửa, giao việc và hủy nhiệm vụ (`status = 'cancelled'`) của nhóm.

*(Khi chuyển trưởng nhóm hoặc xóa nhóm mà không còn làm trưởng nhóm khác đang hoạt động, vai trò tài khoản tự động trở về `student`.)*

---

<a id="muc-6"></a>

## ⚙️ 6. CHỨC NĂNG VÀ API BACKEND

Mọi endpoint sử dụng kết nối PDO dùng chung tại [Code/Backend/database.php](Code/Backend/database.php), trả JSON dạng `{ "data": ... }` hoặc `{ "error": "..." }` và yêu cầu `X-CSRF-Token` (lấy từ `groups.php?action=csrf` hoặc `tasks.php?action=csrf`) cho mọi thao tác `POST`, `PATCH`, `DELETE`.

| Miền chức năng | Endpoint PHP | Các action chính | Giao diện frontend |
|---|---|---|---|
| Xác thực & Hồ sơ | [auth.php](Code/Backend/auth.php) | `GET avatar/me/profile`, `POST login/logout/profile_update/change_password`, `PATCH profile/change_password` | `LoginPage`, `LecturerLoginPage`, `AdminLoginPage`, `ProfilePage` |
| Tài khoản | [users.php](Code/Backend/users.php) | `GET users`, `POST create/reset_password`, `PATCH update`, `DELETE delete` | `UsersPage` (`/users`) |
| Đợt đồ án | [semesters.php](Code/Backend/semesters.php) | `GET semesters/semester`, `POST create`, `PATCH update`, `DELETE/POST delete` | `SemestersPage` (`/semesters`) |
| Đề tài | [topics.php](Code/Backend/topics.php) | `GET topics/topic/registrations/suggestions`, `POST create/register/delete`, `PATCH update/review_suggestion/cancel_registration`, `DELETE delete` | `TopicsPage` (`/topics`) |
| Nhóm & Phân công GV | [groups.php](Code/Backend/groups.php) | `GET csrf/lecturer_assignments/groups/group/available_students/requests/invitations/sent_invitations`, `POST request/invite/assign_lecturers_random/create/add_member/activate`, `PATCH review_request/respond_invitation/update/transfer_leader`, `DELETE remove_member/leave_group/dissolve` | `TeamsPage` (`/teams`) |
| Nhiệm vụ | [tasks.php](Code/Backend/tasks.php) | `GET csrf/tasks/task`, `POST create`, `PATCH update/status`, `DELETE delete` | `TasksPage` (`/tasks`) |
| Tiến độ | [progress.php](Code/Backend/progress.php) | `GET group` | `ProgressPage` (`/progress`) |
| Báo cáo & Điểm | [reports.php](Code/Backend/reports.php) | `GET reports/report/download/report_scores/grades`, `POST submit/create/feedback/reply_feedback`, `PATCH update/update_feedback_score` | `ReportsWorkspace` (`/reports`, `/reports?tab=grades`, `/grades`) |
| Hội đồng & Bảo vệ | [defense.php](Code/Backend/defense.php) | `GET lecturers/councils/schedules/schedule/grade_summary`, `POST create_council/create_schedule/score/save_grade/publish_grades`, `PATCH update_council/update_schedule` | *(Chưa gắn route riêng)* |
| Thông báo | [notifications.php](Code/Backend/notifications.php) | `GET notifications`, `PATCH read/read_all` | `NotificationsPage` (`/notifications`) |
| Chatbot FAQ & AI | [chatbot.php](Code/Backend/chatbot.php) | `GET faqs/sessions/messages/manage_faqs`, `POST send/answer_feedback/create_faq`, `PATCH update_faq` | `ChatbotWidget` (mọi trang sau đăng nhập; `/chatbot` tự mở widget) |

> **Lưu ý về email reset mật khẩu:** [users.php](Code/Backend/users.php) gọi [mail_service.php](Code/Backend/mail_service.php) khi chạy `action=reset_password`. Dịch vụ hỗ trợ gửi SMTP qua SSL/TLS (`AUTH LOGIN`/`AUTH PLAIN`) hoặc fallback sang hàm `mail()` của PHP. API luôn trả kèm `temporary_password`, `email_sent` và `email_error` để quản trị viên biết trạng thái gửi email.

> **Lưu ý về lưu trữ tệp tải lên:**
> - Báo cáo chấp nhận PDF/DOC/DOCX/ZIP tối đa **100 MB**, lưu tại `Code/Backend/storage/reports` (chặn truy cập trực tiếp bởi `storage/.htaccess`, tải qua `reports.php?action=download`). [Code/Backend/.htaccess](Code/Backend/.htaccess) cấu hình `upload_max_filesize 100M` và `post_max_size 110M`.
> - Ảnh đại diện chấp nhận JPEG/PNG/WebP tối đa **5 MB** và `4096 × 4096` px, lưu tại `Code/Backend/storage/avatars` và trả qua `auth.php?action=avatar`.

---

<a id="muc-7"></a>

## 🛠️ 7. CÔNG NGHỆ SỬ DỤNG

| Công nghệ | Vai trò |
|---|---|
| PHP 8.x | REST/JSON API, session cookie, PDO, cURL (Gemini), SMTP socket mailer |
| MySQL / MariaDB | Lưu trữ dữ liệu, khóa ngoại, views và triggers nghiệp vụ |
| React 19 & JSX | Xây dựng giao diện SPA theo feature |
| React Router 7 | Định tuyến và bảo vệ route theo vai trò |
| Axios | HTTP client tự động đính kèm `withCredentials` và `X-CSRF-Token` |
| `@fontsource-variable/inter` | Bộ phông chữ Inter tích hợp cục bộ |
| Vite 8 | Dev server, proxy API và build production |
| Google Gemini API | Trả lời hội thoại chatbot kết hợp FAQ và ngữ cảnh người dùng |
| `oxlint` & `node:test` | Kiểm tra chất lượng mã nguồn và unit test frontend |
| Apache (XAMPP) | Phục vụ PHP API và bản build tĩnh `Code/frontend/dist/` |

---

<a id="muc-8"></a>

## 🏗️ 8. KIẾN TRÚC HỆ THỐNG

- **Presentation Layer (`Code/frontend/src`)**: Định tuyến tại [routes/index.jsx](Code/frontend/src/routes/index.jsx), trạng thái phiên đăng nhập tại [AuthContext.jsx](Code/frontend/src/contexts/AuthContext.jsx), lớp gọi API và chuyển đổi `snake_case ↔ camelCase` tại `src/api/*Api.js` (chế độ mock `VITE_USE_MOCK=true` bị chặn trong production build bởi [runtime.js](Code/frontend/src/config/runtime.js)).
- **Application Layer (`Code/Backend`)**: Các endpoint PHP theo miền nghiệp vụ dùng chung kiểm tra xác thực, phân quyền và CSRF trong [api_common.php](Code/Backend/api_common.php); tính điểm báo cáo tách tại [report_scores.php](Code/Backend/report_scores.php); dịch vụ tích hợp ngoài nằm tại [gemini_service.php](Code/Backend/gemini_service.php) và [mail_service.php](Code/Backend/mail_service.php).
- **Data Layer (`database/` + `Code/Backend/database.php`)**: Kết nối PDO với prepared statements, transaction (`FOR UPDATE`), khóa ngoại, 2 views (`tao_view.sql`) và 17 triggers (`kiem_tra_tien_do.sql`, `quan_ly_de_tai.sql` / `eduprojecthub-xampp.sql`).

### Luồng xử lý yêu cầu ghi

1. Trình duyệt gửi request với session cookie (`withCredentials: true`).
2. Interceptor trong [client.js](Code/frontend/src/api/client.js) tự động lấy `csrf_token` từ `groups.php?action=csrf` và đính kèm header `X-CSRF-Token`.
3. Endpoint PHP gọi `apiRequireActor()` để xác thực người dùng đang hoạt động trực tiếp từ MySQL, kiểm tra vai trò và quyền trên bản ghi, rồi ghi xuống CSDL trong transaction khi cần.

---

<a id="muc-9"></a>

## 📁 9. CẤU TRÚC THƯ MỤC

```text
EduProjectHub/
├── Code/
│   ├── Backend/
│   │   ├── .htaccess                  # Giới hạn upload 100M / post_max_size 110M
│   │   ├── config/local.php           # Cấu hình Gemini API key & SMTP cục bộ
│   │   ├── storage/                   # Thư mục lưu avatars & reports (chặn truy cập trực tiếp)
│   │   ├── database.php               # Kết nối PDO dùng chung tới MySQL
│   │   ├── api_common.php             # Auth, phân quyền vai trò, CSRF, helper JSON
│   │   ├── auth.php                   # Đăng nhập, đăng xuất, me, hồ sơ, avatar, đổi mật khẩu
│   │   ├── users.php                  # Quản lý tài khoản & reset mật khẩu gửi email (Admin)
│   │   ├── semesters.php              # Quản lý đợt đồ án
│   │   ├── topics.php                 # Quản lý, gợi ý & đăng ký/hủy đăng ký đề tài
│   │   ├── groups.php                 # Nhóm, thành viên, lời mời, yêu cầu, phân công GV
│   │   ├── tasks.php                  # Nhiệm vụ nhóm
│   │   ├── progress.php               # Tiến độ nhóm và thành viên
│   │   ├── reports.php                # Báo cáo, tải tệp, nhận xét, trả lời hai chiều, điểm
│   │   ├── report_scores.php          # Tính điểm trung bình báo cáo theo nhóm
│   │   ├── defense.php                # API hội đồng, lịch bảo vệ và điểm tổng kết
│   │   ├── notifications.php          # Thông báo người dùng
│   │   ├── chatbot.php                # Chatbot FAQ + Gemini + answer_feedback
│   │   ├── chatbot_context.php        # Ngữ cảnh dữ liệu theo quyền cho chatbot
│   │   ├── chatbot_message_times.php  # Xử lý thời gian tin nhắn chatbot
│   │   ├── gemini_service.php         # Gọi Google Gemini API qua cURL
│   │   └── mail_service.php           # Gửi email SMTP (SSL/TLS) / fallback PHP mail()
│   └── frontend/
│       ├── public/.htaccess           # Rewrite SPA cho Apache
│       ├── .env.example               # VITE_USE_MOCK=false
│       ├── .env.production            # VITE_USE_MOCK=false
│       ├── vite.config.js             # Proxy /EduProjectHub/Code/Backend -> http://localhost
│       └── src/
│           ├── api/                   # Service API, mock/* và *.test.js
│           ├── components/            # ProtectedRoute, RoleRoute, PageHeading, StatCard
│           ├── config/runtime.js      # Kiểm soát chế độ mock
│           ├── contexts/              # AuthContext
│           ├── features/              # auth, chatbot, dashboard, grades, notifications,
│           │                          # profile, progress, reports, semesters, tasks,
│           │                          # teams, topics, users
│           ├── layouts/               # MainLayout (menu, chấm đỏ thông báo, ChatbotWidget)
│           ├── routes/                # AppRoutes
│           ├── styles/                # CSS tokens và giao diện dùng chung
│           └── utils/roles.js         # Định nghĩa vai trò và quyền hiển thị
├── database/
│   ├── README.md                      # Hướng dẫn cài đặt, migration, API contract
│   ├── filetong/
│   │   ├── eduprojecthub-xampp.sql    # Gói SQL trọn bộ (schema + triggers + views + tài khoản admin)
│   │   └── readme.md
│   ├── Tai_khoan.sql                  # Tạo DB, bảng users & tài khoản admin mặc định
│   ├── quan_ly_do_an.sql              # project_rounds
│   ├── quan_ly_nhom.sql               # student_groups
│   ├── quan_ly_thanh_vien.sql         # group_members
│   ├── quan_ly_loi_moi.sql            # group_invitations
│   ├── quan_ly_yeu_cau.sql            # group_requests
│   ├── phan_cong_giang_vien.sql       # group_lecturers
│   ├── quan_ly_nhiem_vu.sql           # tasks
│   ├── kiem_tra_tien_do.sql           # Triggers kiểm tra nghiệp vụ nhóm/thành viên/GV
│   ├── tao_view.sql                   # Views vw_group_list, vw_group_member_details
│   ├── bao_cao_do_an.sql              # reports, report_versions, report_feedback, replies
│   ├── bao_ve_diem_so.sql             # defense_councils, schedules, scores, final_grades
│   ├── chatbot-faqs.sql               # chatbot_faqs, chat_sessions, chat_messages
│   ├── quan_ly_de_tai.sql             # project_topics, registrations, suggestions, notifications & triggers
│   ├── quan_ly_hoc_ky.sql             # Schema project_rounds bổ sung
│   ├── kiem_thu.sql                   # Truy vấn kiểm thử tham khảo
│   └── upgrade-*.sql                  # Các script nâng cấp cho CSDL cũ
├── docs/                              # requirements, system-architecture, database-design, user-manual, api-defense-for-m1
├── tests/                             # test-cases.md, m2-qa/test-plan.md, *.test.php
├── LICENSE                            # Giấy phép MIT
└── README.md
```

---

<a id="muc-10"></a>

## 🗄️ 10. THIẾT KẾ CƠ SỞ DỮ LIỆU

Cơ sở dữ liệu `eduprojecthub` dùng charset `utf8mb4` và engine `InnoDB`. Thứ tự import từng file lẻ và danh sách migration nâng cấp xem chi tiết tại [database/README.md](database/README.md).

### Các bảng dữ liệu chính

| Bảng | Mục đích |
|---|---|
| `users` | Tài khoản, `username`, `student_code`, hồ sơ, `avatar_url` và 5 vai trò |
| `project_rounds` | Học kỳ / đợt đồ án và giới hạn số thành viên |
| `project_topics`, `topic_registrations`, `topic_suggestions` | Đề tài, đăng ký đề tài và hàng đợi gợi ý đề tài |
| `student_groups`, `group_members` | Nhóm đồ án và lịch sử thành viên |
| `group_invitations`, `group_requests` | Lời mời (kèm `invite_code`) và yêu cầu tham gia nhóm |
| `group_lecturers` | Phân công giảng viên hướng dẫn (tối đa 3 nhóm/giảng viên) |
| `tasks` | Nhiệm vụ, người phụ trách, hạn hoàn thành và trạng thái |
| `reports`, `report_versions`, `report_feedback`, `report_feedback_replies` | Đợt báo cáo, phiên bản nộp (tệp + liên kết), nhận xét/điểm và phản hồi hai chiều |
| `defense_councils`, `defense_council_members`, `defense_schedules`, `defense_scores`, `final_grades` | Hội đồng, lịch bảo vệ, điểm bảo vệ và điểm tổng kết |
| `notifications` | Thông báo người dùng theo sự kiện |
| `chatbot_faqs`, `chat_sessions`, `chat_messages` | FAQ theo `visibility`, phiên hội thoại và `answer_feedback` |

> **Dữ liệu khởi tạo:** Các file SQL dữ liệu mẫu đã được gỡ bỏ. Khi import mới [eduprojecthub-xampp.sql](database/filetong/eduprojecthub-xampp.sql) (hoặc bộ schema bắt đầu từ [Tai_khoan.sql](database/Tai_khoan.sql)), hệ thống chỉ tạo duy nhất tài khoản quản trị mặc định `admin` (mật khẩu `123456`).

---

<a id="muc-11"></a>

## 🔄 11. QUY TRÌNH NGHIỆP VỤ

1. **Khởi tạo hệ thống:** Đăng nhập tài khoản `admin` tại `/admin-login` → đổi mật khẩu → tạo tài khoản cho người đào tạo (`training_manager`), giảng viên (`lecturer`) và sinh viên (`student`).
2. **Chuẩn bị đợt & đề tài:** Người đào tạo tạo đợt đồ án (`open`) và đề tài; giảng viên hoặc người đào tạo theo dõi.
3. **Lập nhóm & phân công GV:** Sinh viên tạo nhóm (tự nâng thành `team_leader`) hoặc xin vào nhóm bằng mã nhóm / chấp nhận lời mời. Người đào tạo phân công giảng viên ngẫu nhiên tại mục **Nhóm** (tối đa 3 nhóm/giảng viên).
4. **Chọn đề tài:** Trưởng nhóm đăng ký đề tài có sẵn, gửi gợi ý để người đào tạo duyệt, hoặc tự tạo đề tài và tham gia ngay.
5. **Thực hiện & báo cáo:** Trưởng nhóm/giảng viên giao và sửa nhiệm vụ; sinh viên cập nhật trạng thái nhiệm vụ được giao. Giảng viên tạo đợt báo cáo, sinh viên nộp tệp/liên kết, giảng viên nhận xét/chấm điểm (0–10) và trao đổi phản hồi hai chiều. Điểm trung bình báo cáo hiển thị tại `/reports?tab=grades`.
6. **Chatbot trợ lý:** Người dùng mở nút chat nổi ở góc dưới phải để tra cứu FAQ gợi ý theo vai trò và hỏi đáp qua Gemini API.

---

<a id="muc-12"></a>

## 🔐 12. BẢO MẬT HỆ THỐNG

- Mật khẩu băm bằng `password_hash()` / `password_verify()`, không bao giờ trả về qua API.
- Xác thực phiên qua PHP session cookie (`HttpOnly`, `SameSite=Lax`, `Secure` khi HTTPS); `session_regenerate_id(true)` khi đăng nhập.
- Bảo vệ mọi thao tác `POST`/`PATCH`/`DELETE` bằng `X-CSRF-Token`.
- Kiểm tra vai trò và quyền truy cập bản ghi ở backend từ CSDL trên từng request.
- Truy vấn hoàn toàn bằng PDO prepared statements; hạn chế SQL injection.
- Kiểm tra MIME, phần mở rộng (`pdf`, `doc`, `docx`, `zip`) và dung lượng tệp báo cáo (100 MB); lưu tại `Code/Backend/storage/reports` có `.htaccess` chặn truy cập trực tiếp.
- Kiểm tra ảnh đại diện thực tế bằng `finfo` + `getimagesize`, giới hạn 5 MB / 4096 × 4096 px.
- Chống email header injection trong [mail_service.php](Code/Backend/mail_service.php) và không commit Gemini API key hay mật khẩu SMTP thật (dùng biến môi trường hoặc `Code/Backend/config/local.php` với `git update-index --skip-worktree`).

---

<a id="muc-13"></a>

## 💻 13. CÀI ĐẶT VÀ CHẠY DỰ ÁN

### 13.1. Yêu cầu môi trường

- XAMPP (Apache + PHP 8.x có bật `curl` + MySQL/MariaDB).
- Node.js & npm.

### 13.2. Thiết lập CSDL và Backend

1. Đặt repository tại thư mục web root của Apache (ví dụ `D:\xampp\htdocs\EduProjectHub` hoặc `C:\xampp\htdocs\EduProjectHub`).
2. Bật **Apache** và **MySQL** trong XAMPP.
3. Mở `http://localhost/phpmyadmin` → **Import** ngay từ trang chủ (không cần tạo hay chọn database trước) → chọn [database/filetong/eduprojecthub-xampp.sql](database/filetong/eduprojecthub-xampp.sql). File tự tạo database `eduprojecthub`. Không import vào CSDL đang có dữ liệu (xem [database/README.md](database/README.md)).
4. *(Tùy chọn)* Cấu hình biến môi trường DB nếu khác mặc định XAMPP (`DB_HOST=localhost`, `DB_PORT=3306`, `DB_NAME=eduprojecthub`, `DB_USER=root`, `DB_PASSWORD=""`).
5. *(Tùy chọn cho Chatbot AI & gửi email reset mật khẩu)* Cấu hình `GEMINI_API_KEY` (hoặc `gemini_api_key`) và các biến `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `APP_URL` trong biến môi trường Apache hoặc [Code/Backend/config/local.php](Code/Backend/config/local.php). Chạy lệnh sau để tránh commit nhầm cấu hình cục bộ:
   ```powershell
   git update-index --skip-worktree Code/Backend/config/local.php
   ```

### 13.3. Chạy Frontend

Mở PowerShell tại `Code/frontend`:

```powershell
cd Code/frontend
Copy-Item .env.example .env
npm install
npm run dev
```

- Mở URL Vite in ra trên terminal (mặc định `http://localhost:5173/`). Proxy trong [vite.config.js](Code/frontend/vite.config.js) chuyển tiếp `/EduProjectHub/Code/Backend` tới `http://localhost`.
- Hoặc build tĩnh để chạy trực tiếp qua Apache:

```powershell
cd Code/frontend
Copy-Item .env.example .env.production
npm run build
```

Sau đó mở `http://localhost/EduProjectHub/Code/frontend/dist/`. Khi kiểm thử nhiều vai trò cùng lúc, dùng cửa sổ ẩn danh hoặc trình duyệt riêng vì phiên đăng nhập dùng chung cookie.

### 13.4. Tài khoản mặc định

CSDL mới chỉ tạo sẵn **duy nhất** tài khoản quản trị:

| Vai trò | Tên đăng nhập | Mật khẩu mặc định | Cổng đăng nhập |
|---|---|---|---|
| Quản trị viên | `admin` | `123456` | `/admin-login` |

> Nên đổi mật khẩu `admin` ngay sau lần đăng nhập đầu tiên và tạo thêm tài khoản người đào tạo, giảng viên, sinh viên tại mục **Tài khoản** (`/users`).

---

<a id="muc-14"></a>

## 🧪 14. KIỂM THỬ

### Kiểm tra cú pháp PHP & test backend

```powershell
Get-ChildItem Code\Backend -Filter *.php -Recurse | ForEach-Object { php -l $_.FullName }
php tests\chatbot-message-times.test.php
php tests\report-scores.test.php
```

*(Nếu dùng XAMPP mà chưa thêm `php` vào `PATH`, thay `php` bằng `D:\xampp\php\php.exe` hoặc `C:\xampp\php\php.exe`. Lưu ý: `tests\report-scores.test.php` cần đồng bộ lại cột bảng tạm `report_feedback` với `report_scores.php` hiện tại.)*

### Lint, build và unit test Frontend

```powershell
cd Code/frontend
npm run lint
npm run build
node --test --test-concurrency=1 src/api/teamApi.test.js src/api/reportApi.test.js src/api/reportReplyMock.test.js src/api/userApi.test.js src/features/reports/ReportsCalendar.test.js src/features/chatbot/ChatbotWidget.test.js
```

### Tài liệu QA / kiểm thử thủ công

- [tests/test-cases.md](tests/test-cases.md)
- [tests/m2-qa/test-plan.md](tests/m2-qa/test-plan.md)
- [database/kiem_thu.sql](database/kiem_thu.sql)

---

<a id="muc-15"></a>

## 🗺️ 15. LỘ TRÌNH VÀ TRẠNG THÁI DỰ ÁN

### Đã hoàn thành

- [x] Xác thực 3 cổng, hồ sơ cá nhân (kèm upload avatar), đổi mật khẩu.
- [x] Quản lý tài khoản (Admin) kèm reset mật khẩu ngẫu nhiên và gửi email SMTP ([mail_service.php](Code/Backend/mail_service.php)).
- [x] Quản lý đợt đồ án, tự động đóng đợt hết hạn và kiểm tra điều kiện đóng đợt.
- [x] Quản lý đề tài, gợi ý đề tài, tạo & tham gia trực tiếp, hủy đăng ký, lưu trữ đề tài nháp.
- [x] Quản lý nhóm, mã mời, xin vào nhóm bằng mã nhóm, phân công giảng viên ngẫu nhiên (tối đa 3 nhóm/GV).
- [x] Quản lý nhiệm vụ và theo dõi tiến độ nhóm/thành viên.
- [x] Lịch hạn nộp báo cáo, upload/download tệp (100 MB) + liên kết đính kèm, nhận xét, chấm điểm (1 điểm/GV/đợt) và phản hồi hai chiều.
- [x] Thông báo theo sự kiện kèm chấm đỏ chưa đọc.
- [x] Chatbot widget tích hợp FAQ + Gemini API + ngữ cảnh theo quyền + báo câu trả lời chưa đúng.
- [x] Loại bỏ dữ liệu mẫu SQL, chỉ giữ tài khoản `admin` mặc định; mọi thao tác chỉnh sửa ở chế độ chạy thật đều lưu trực tiếp vào MySQL.

### Hướng phát triển tiếp theo

- [ ] Gắn giao diện React cho quản lý hội đồng/lịch bảo vệ (`defense.php`) và quản trị FAQ (`chatbot.php`).
- [ ] Đồng bộ lại file kiểm thử `tests/report-scores.test.php` với cột `rf.id` và `rf.lecturer_user_id`.
- [ ] Mở rộng thông báo email tự động cho hạn nộp báo cáo/nhiệm vụ, nhật ký `audit_logs` và sao lưu/khôi phục.

---

<a id="muc-16"></a>

## 🤝 16. HƯỚNG DẪN ĐÓNG GÓP

1. Tạo nhánh mới theo quy ước (`feature/...`, `fix/...`, `docs/...`).
2. Thực hiện thay đổi và chạy lint/build/test trước khi tạo Pull Request.
3. Không commit mật khẩu, thông tin kết nối thật, Gemini API key hoặc thông tin SMTP thật.
4. Cập nhật lại tài liệu (`README.md`, `database/README.md`, `Code/frontend/README.md`, `docs/`) khi thay đổi API, schema hoặc quyền hạn.

---

<a id="muc-17"></a>

## 👨‍💻 17. TÁC GIẢ

**Tên dự án:** Hệ thống quản lý đồ án sinh viên kết hợp Chatbot  
**Tên tiếng Anh:** Student Project Management System with Chatbot  
**Tác giả:** Nhóm 4  
**Trường:** TRƯỜNG ĐẠI HỌC GIAO THÔNG VẬN TẢI  
**Khoa/Bộ môn:** Khoa Công nghệ thông tin  
**Giảng viên hướng dẫn:** Đặng Nhân Cách  
**PM phụ trách:** Phạm Văn Phi Long  
Repository: `EduProjectHub`

---

<a id="muc-18"></a>

## 📄 18. GIẤY PHÉP

Dự án sử dụng giấy phép MIT; chi tiết xem tại [LICENSE](LICENSE).

---

**Student Project Management System with Chatbot**  
*Quản lý đồ án tập trung — Theo dõi tiến độ rõ ràng — Hỗ trợ sinh viên hiệu quả.*
