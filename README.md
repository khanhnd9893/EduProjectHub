# 🎓 HỆ THỐNG QUẢN LÝ ĐỒ ÁN SINH VIÊN KẾT HỢP CHATBOT

**Student Project Management System with Chatbot**

Hệ thống quản lý đồ án sinh viên là ứng dụng web sử dụng giao diện **React 19 + Vite** và backend **PHP 8.x + MySQL/MariaDB**. Hệ thống hỗ trợ đầy đủ các luồng nghiệp vụ cốt lõi: đăng nhập 3 cổng theo vai trò, hồ sơ cá nhân, quản lý tài khoản, quản lý đợt đồ án, quản lý/đăng ký đề tài, thành lập nhóm (bao gồm theo dõi nhóm mới tạo và nhóm đã xóa cho giảng viên/admin/người đào tạo), phân công giảng viên, giao/sửa nhiệm vụ, theo dõi tiến độ, nộp báo cáo kèm lịch hạn nộp, nhận xét/chấm điểm và phản hồi lại nhận xét, thông báo, dashboard theo vai trò và chatbot trợ lý tích hợp Gemini API dựa trên FAQ. Phần hội đồng và lịch bảo vệ đã có API backend ([defense.php](Code/Backend/defense.php)) cùng xem điểm tổng kết đã công bố tại giao diện, trong khi giao diện quản trị hội đồng/lịch bảo vệ riêng chưa được gắn route.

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

Dự án **Student Project Management System with Chatbot (`EduProjectHub`)** tập trung toàn bộ các nghiệp vụ này vào một nền tảng web thống nhất với 5 vai trò: **Quản trị viên (`admin`)**, **Người đào tạo (`training_manager`)**, **Giảng viên (`lecturer`)**, **Trưởng nhóm (`team_leader`)** và **Sinh viên (`student`)**. Mọi quyền truy cập được xác thực ở backend từ phiên đăng nhập và cơ sở dữ liệu; quyền trưởng nhóm chỉ áp dụng cho đúng nhóm mà tài khoản đang phụ trách. Chatbot trợ lý kết hợp FAQ đã công bố, ngữ cảnh dữ liệu đồ án trong phạm vi quyền của người dùng và **Google Gemini API** (xem cấu hình tại [Code/frontend/README.md](Code/frontend/README.md)).

### Thông tin dự án

| Thuộc tính | Nội dung |
|---|---|
| Tên dự án | Hệ thống quản lý đồ án sinh viên kết hợp Chatbot |
| Tên tiếng Anh | Student Project Management System with Chatbot |
| Loại dự án | Ứng dụng web |
| Lĩnh vực | Giáo dục, quản lý đào tạo |
| Backend | PHP 8.x (PDO + REST/JSON APIs) |
| Frontend | React 19, JavaScript/JSX, React Router 7, Axios, CSS, Vite 8 |
| Cơ sở dữ liệu | MySQL / MariaDB |
| Môi trường phát triển | Visual Studio Code, XAMPP, Node.js |
| Quản lý mã nguồn | Git và GitHub |
| Ngôn ngữ giao diện | Tiếng Việt |
| Trạng thái | Đang hoàn thiện |

---

<a id="muc-2"></a>

## 🎯 2. LÝ DO CHỌN ĐỀ TÀI

- Thông tin đợt đồ án, đề tài, nhóm và tài liệu thường bị phân tán ở nhiều nơi.
- Sinh viên gặp khó khăn khi theo dõi hạn nhiệm vụ, hạn nộp báo cáo và phản hồi từ giảng viên.
- Giảng viên cần một nơi tập trung để theo dõi tình hình thành lập/giải tán nhóm, giao việc, xem tiến độ và chấm điểm báo cáo.
- Quản trị viên cần quản lý tài khoản và tra cứu dữ liệu toàn hệ thống; người đào tạo cần công cụ điều phối đợt đồ án, đề tài, phân công giảng viên và lịch báo cáo.
- Chatbot giúp sinh viên và các vai trò khác tra cứu nhanh quy định, hướng dẫn và thông tin đồ án trong phạm vi được phép.

---

<a id="muc-3"></a>

## 🚀 3. MỤC TIÊU DỰ ÁN

### 3.1. Mục tiêu tổng quát

Xây dựng hệ thống web quản lý đồ án sinh viên xuyên suốt vòng đời đồ án, bảo đảm phân quyền chặt chẽ phía máy chủ và tích hợp chatbot hỗ trợ tra cứu thông tin.

### 3.2. Mục tiêu cụ thể

- Đăng nhập bằng `username` qua 3 cổng riêng: sinh viên/trưởng nhóm (`/login`), giảng viên (`/lecturer-login`), quản trị viên/người đào tạo (`/admin-login`); từ chối đăng nhập sai cổng.
- Xem và cập nhật hồ sơ cá nhân, đổi mật khẩu; mã sinh viên ở chế độ chỉ đọc.
- Quản trị viên tạo, tìm kiếm, cập nhật, khóa/mở khóa, xóa (khi chưa có ràng buộc khóa ngoại) và đặt lại mật khẩu tạm thời cho tài khoản.
- Dashboard hiển thị số liệu phù hợp theo từng vai trò.
- Quản lý đợt đồ án (tạo, sửa, đóng/mở, xóa khi chưa có dữ liệu liên quan, tự động đóng đợt hết hạn).
- Quản lý và tìm kiếm đề tài; trưởng nhóm đăng ký đề tài được xác nhận ngay hoặc gửi đề xuất để người đào tạo xét duyệt.
- Quản lý nhóm sinh viên: tạo nhóm, xin vào nhóm bằng mã nhóm, mời/duyệt thành viên, chuyển trưởng nhóm, rời nhóm, giải tán nhóm; cho phép giảng viên, quản trị viên và người đào tạo theo dõi các nhóm mới tạo và nhóm đã xóa.
- Phân công giảng viên hướng dẫn với giới hạn tối đa 3 nhóm cho mỗi giảng viên.
- Quản lý nhiệm vụ, theo dõi tiến độ theo nhóm/thành viên và cảnh báo quá hạn.
- Nộp báo cáo (tệp PDF/DOC/DOCX/ZIP kèm tùy chọn liên kết đính kèm), lịch hạn nộp, tải tệp đã nộp, nhận xét/chấm điểm và phản hồi lại nhận xét. Giảng viên tạo đợt báo cáo; người đào tạo chỉ chỉnh sửa đợt đã có.
- Mỗi giảng viên nhập một điểm cho mỗi đợt báo cáo và có thể sửa điểm đó; thành viên nhóm được thông báo khi có điểm mới/cập nhật.
- Gửi thông báo phân công, báo cáo, nhiệm vụ và lịch bảo vệ; thông báo chưa đọc được đánh dấu bằng chấm đỏ. Tích hợp chatbot trợ lý FAQ + Gemini AI.

---

<a id="muc-4"></a>

## 📋 4. PHẠM VI DỰ ÁN

### 4.1. Phạm vi chức năng trong repository

1. Xác thực 3 cổng, hồ sơ cá nhân và quản lý tài khoản.
2. Quản lý đợt đồ án / học kỳ.
3. Quản lý đề tài và đăng ký đề tài.
4. Quản lý nhóm sinh viên và phân công giảng viên hướng dẫn.
5. Quản lý nhiệm vụ và theo dõi tiến độ.
6. Lịch báo cáo, nộp phiên bản tài liệu, nhận xét, phản hồi và điểm số.
7. API quản lý hội đồng và lịch bảo vệ ([defense.php](Code/Backend/defense.php)).
8. Thông báo trong hệ thống.
9. Chatbot trợ lý (FAQ + Gemini API + ngữ cảnh người dùng).
10. Dashboard tổng quan theo vai trò.

### 4.2. Môi trường triển khai

Ứng dụng được xây dựng để chạy cục bộ qua XAMPP (Apache + MySQL/MariaDB + PHP 8.x) kết hợp Vite cho môi trường phát triển hoặc bản build tĩnh `Code/frontend/dist/` phục vụ qua Apache. Chi tiết cấu hình sản phẩm và biến môi trường xem tại [Code/frontend/README.md](Code/frontend/README.md).

### 4.3. Ngoài phạm vi hiện tại (hướng mở rộng)

- Ứng dụng di động độc lập.
- Tích hợp chữ ký số hoặc LMS của nhà trường.
- Phân tích tiến độ bằng mô hình học máy.
- Chatbot đọc trực tiếp nội dung tệp báo cáo tải lên (RAG trên PDF/DOCX).
- Nhật ký hoạt động quản trị (`audit_logs`), cấu hình hệ thống động và sao lưu/khôi phục trực tiếp trên web.

---

<a id="muc-5"></a>

## 👥 5. ĐỐI TƯỢNG SỬ DỤNG VÀ PHÂN QUYỀN

Hệ thống có 5 vai trò tài khoản. Quyền hạn được kiểm tra ở backend đối với từng yêu cầu API; riêng quyền trưởng nhóm luôn được xác thực theo từng nhóm (`student_groups.leader_user_id`), không chỉ dựa vào `users.role`.

### 5.1. Quản trị viên — `admin`

Quản trị viên quản lý tài khoản và có quyền **xem chỉ đọc** dữ liệu nghiệp vụ toàn hệ thống:

- Đăng nhập qua `/admin-login`, đăng xuất, cập nhật hồ sơ cá nhân và đổi mật khẩu.
- Tạo, tìm kiếm/lọc, cập nhật thông tin/vai trò, khóa/mở khóa, đặt lại mật khẩu tạm thời (hiển thị một lần) và xóa tài khoản chưa phát sinh dữ liệu liên quan.
- Xem danh sách và chi tiết toàn bộ nhóm (bao gồm nhóm mới tạo và nhóm đã xóa), đợt đồ án, đề tài, đăng ký đề tài, nhiệm vụ, tiến độ, báo cáo, điểm và FAQ ở chế độ chỉ đọc; không ghi vào các nghiệp vụ đồ án.
- Cấu hình hệ thống, nhật ký hoạt động và sao lưu/khôi phục chưa có API quản trị.

### 5.2. Sinh viên — `student`

- Đăng nhập qua `/login`, đăng xuất, cập nhật hồ sơ cá nhân và đổi mật khẩu.
- Xem đề tài đang mở; tạo nhóm mới (tài khoản tự động nâng thành `team_leader`), gửi yêu cầu tham gia nhóm (gồm nhập mã nhóm qua `Tham gia nhóm có sẵn` khi chưa có nhóm), nhận/phản hồi lời mời, rời nhóm.
- Xem nhiệm vụ và tiến độ của nhóm mình; cập nhật trạng thái nhiệm vụ được giao cho bản thân.
- Xem lịch/danh sách báo cáo, nộp tệp báo cáo (PDF/DOC/DOCX/ZIP tối đa 100 MB) kèm liên kết đính kèm tùy chọn, tải tệp đã nộp, phản hồi lại nhận xét của giảng viên, xem điểm trung bình báo cáo và điểm bảo vệ đã công bố tại `/reports?tab=grades`.
- Xem thông báo cá nhân; dùng chatbot trợ lý nổi, xem lịch sử hội thoại và báo câu trả lời chưa đúng.

### 5.3. Trưởng nhóm — `team_leader`

Kế thừa toàn bộ quyền của Sinh viên, đồng thời tại nhóm mình làm trưởng nhóm có thể:

- Cập nhật thông tin nhóm, chuyển quyền trưởng nhóm, kích hoạt nhóm (`forming` → `active`) hoặc xóa/giải tán nhóm (`dissolved`).
- Thêm trực tiếp sinh viên, gửi lời mời (sinh mã mời), duyệt/từ chối yêu cầu tham gia và xóa thành viên khỏi nhóm.
- Đăng ký đề tài cho nhóm trong cùng đợt đồ án.
- Tạo, chỉnh sửa, giao việc, hủy và xóa nhiệm vụ của nhóm.

*(Khi chuyển trưởng nhóm hoặc giải tán nhóm mà không còn làm trưởng nhóm khác đang hoạt động, vai trò tài khoản tự động trở về `student`.)*

### 5.4. Giảng viên — `lecturer`

- Đăng nhập qua `/lecturer-login`, đăng xuất, cập nhật hồ sơ và đổi mật khẩu.
- Tại mục **Nhóm**: xem toàn bộ danh sách và chi tiết **các nhóm mới tạo (`forming`)** và **các nhóm đã xóa (`dissolved`)** của sinh viên/trưởng nhóm ở chế độ chỉ đọc (kèm bộ lọc trạng thái, tìm kiếm, thông tin người tạo và thành viên trước khi xóa).
- Tại **Đề tài**: xem, tạo và cập nhật đề tài.
- Tại **Tổng quan**, **Nhiệm vụ**, **Tiến độ**, **Báo cáo**: truy cập các nhóm được phân công hướng dẫn, không yêu cầu số nhóm tối thiểu; tạo và chỉnh sửa nhiệm vụ (không xóa nhiệm vụ hoặc đổi trạng thái); tạo đợt báo cáo cho nhóm được phân công, tải tệp đã nộp, gửi nhận xét và nhập một điểm cho mỗi đợt (thang 0–10, tối đa 2 chữ số thập phân). Có thể sửa điểm của chính mình.
- Nhận thông báo phân công có tên nhóm và đề tài; khi sinh viên phản hồi nhận xét, thông báo cho giảng viên hiển thị tên nhóm thực hiện.
- Tham gia hội đồng và chấm điểm bảo vệ qua API [defense.php](Code/Backend/defense.php); quản lý FAQ chatbot qua API [chatbot.php](Code/Backend/chatbot.php).

### 5.5. Người đào tạo — `training_manager`

- Đăng nhập qua `/admin-login`, đăng xuất, cập nhật hồ sơ và đổi mật khẩu.
- Xem, tạo, cập nhật, đóng/mở và xóa (khi chưa có dữ liệu liên quan) đợt đồ án.
- Xem, tạo, cập nhật đề tài và xét duyệt đề xuất đề tài của trưởng nhóm.
- Xem toàn bộ danh sách và chi tiết nhóm (bao gồm nhóm mới tạo và nhóm đã xóa); phân công giảng viên hướng dẫn ngay tại mục **Nhóm**, tối đa 3 nhóm cho mỗi giảng viên.
- Xem nhiệm vụ và tiến độ các nhóm; chỉnh sửa đợt báo cáo đã được giảng viên tạo (không tạo đợt báo cáo).
- Khi đóng đợt đồ án, hệ thống từ chối nếu còn đơn đăng ký đề tài chờ duyệt hoặc nhóm chưa có điểm bảo vệ chính thức; lỗi liệt kê nhóm chưa được đánh giá và giảng viên phụ trách.
- Sử dụng API hội đồng và lịch bảo vệ trong [defense.php](Code/Backend/defense.php).

---

<a id="muc-6"></a>

## ⚙️ 6. CHỨC NĂNG HỆ THỐNG

### 6.1. Xác thực, hồ sơ và tài khoản

- API: [auth.php](Code/Backend/auth.php), [users.php](Code/Backend/users.php), [api_common.php](Code/Backend/api_common.php).
- Giao diện: [LoginPage.jsx](Code/frontend/src/features/auth/LoginPage.jsx), [LecturerLoginPage.jsx](Code/frontend/src/features/auth/LecturerLoginPage.jsx), [AdminLoginPage.jsx](Code/frontend/src/features/auth/AdminLoginPage.jsx), [ProfilePage.jsx](Code/frontend/src/features/profile/ProfilePage.jsx), [UsersPage.jsx](Code/frontend/src/features/users/UsersPage.jsx).
- Mật khẩu băm bằng `password_hash()`, xác thực bằng session PHP cookie (`HttpOnly`, `SameSite=Lax`) và bảo vệ thao tác ghi bằng `X-CSRF-Token`. Quản trị viên có thể đặt lại mật khẩu và gửi mật khẩu tạm qua email; người dùng chưa có luồng tự khôi phục mật khẩu.

### 6.2. Đợt đồ án / học kỳ

- API: [semesters.php](Code/Backend/semesters.php) (`GET semesters/semester`, `POST create`, `PATCH update`, `DELETE/POST delete`).
- Giao diện: [SemestersPage.jsx](Code/frontend/src/features/semesters/SemestersPage.jsx).
- Hỗ trợ lọc theo trạng thái (`draft`, `open`, `in_progress`, `closed`), kiểm tra điều kiện đóng đợt (không còn đăng ký đề tài `pending` hoặc nhóm `forming`/`active` chưa có điểm bảo vệ công bố), xóa đợt chưa có dữ liệu liên quan và tự động chuyển `closed` khi quá ngày kết thúc. Nếu còn nhóm chưa được đánh giá, lỗi đóng đợt hiển thị tên nhóm và giảng viên phụ trách (hoặc ghi rõ chưa được phân công).

### 6.3. Đề tài và đăng ký đề tài

- API: [topics.php](Code/Backend/topics.php) (`GET topics/topic/registrations/suggestions`, `POST create/register`, `PATCH update/review_suggestion/cancel_registration`, `DELETE delete`).
- Giao diện: [TopicsPage.jsx](Code/frontend/src/features/topics/TopicsPage.jsx).
- Hỗ trợ tìm kiếm, phân trang và đăng ký đề tài theo nhóm thuộc cùng đợt; đăng ký hợp lệ được xác nhận ngay sau khi kiểm tra giới hạn `max_groups`. Trưởng nhóm có thể đề xuất đề tài để người đào tạo xét duyệt. Người đào tạo có thể lưu trữ đề tài bản nháp chưa có nhóm đăng ký.

### 6.4. Nhóm và phân công giảng viên

- API: [groups.php](Code/Backend/groups.php).
- Giao diện: [TeamsPage.jsx](Code/frontend/src/features/teams/TeamsPage.jsx), [AddMemberForm.jsx](Code/frontend/src/features/teams/AddMemberForm.jsx), [InviteMemberForm.jsx](Code/frontend/src/features/teams/InviteMemberForm.jsx), [JoinByCodePanel.jsx](Code/frontend/src/features/teams/JoinByCodePanel.jsx), [JoinRequestsPanel.jsx](Code/frontend/src/features/teams/JoinRequestsPanel.jsx), [MyInvitationsPanel.jsx](Code/frontend/src/features/teams/MyInvitationsPanel.jsx), [LecturerAssignmentPanel.jsx](Code/frontend/src/features/teams/LecturerAssignmentPanel.jsx).
- Tính năng nổi bật:
  - Tạo nhóm, xóa (giải tán) nhóm, rời nhóm, chuyển quyền trưởng nhóm, kích hoạt nhóm.
  - Mời thành viên kèm mã mời (`invite_code`), thêm trực tiếp, xin vào nhóm bằng mã nhóm (`group_code`) và duyệt yêu cầu.
  - Ràng buộc 1 sinh viên chỉ thuộc 1 nhóm đang hoạt động trong cùng đợt đồ án và không vượt `max_members` của đợt (qua trigger SQL và kiểm tra ở PHP).
  - **Giảng viên, Quản trị viên và Người đào tạo** xem được toàn bộ **nhóm mới tạo (`forming`)** và **nhóm đã xóa (`dissolved`)** kèm bộ lọc trạng thái, tìm kiếm, thông tin người tạo, trưởng nhóm, thời gian tạo/xóa và danh sách thành viên trước khi xóa.
  - **Người đào tạo** phân công giảng viên theo giao dịch nguyên tử, chỉ chọn nhóm chưa giải tán và giới hạn tối đa 3 nhóm/giảng viên.
  - Sau khi phân công, giảng viên nhận thông báo tổng hợp các nhóm và đề tài được giao quản lý.

### 6.5. Nhiệm vụ và tiến độ

- API: [tasks.php](Code/Backend/tasks.php), [progress.php](Code/Backend/progress.php).
- Giao diện: [TasksPage.jsx](Code/frontend/src/features/tasks/TasksPage.jsx), [TaskEditForm.jsx](Code/frontend/src/features/tasks/TaskEditForm.jsx), [ProgressPage.jsx](Code/frontend/src/features/progress/ProgressPage.jsx).
- Trưởng nhóm và giảng viên được phân công có thể tạo và chỉnh sửa nhiệm vụ; trưởng nhóm có thể hủy hoặc xóa nhiệm vụ; sinh viên được giao cập nhật trạng thái (`todo`, `in_progress`, `completed`). Trang tiến độ thống kê tổng số, hoàn thành, quá hạn, chưa giao và phân bổ theo từng thành viên.

### 6.6. Báo cáo, phản hồi và điểm

- API: [reports.php](Code/Backend/reports.php), [report_scores.php](Code/Backend/report_scores.php).
- Giao diện: [ReportsWorkspace.jsx](Code/frontend/src/features/reports/ReportsWorkspace.jsx), [ReportsPage.jsx](Code/frontend/src/features/reports/ReportsPage.jsx), [ReportsCalendar.jsx](Code/frontend/src/features/reports/ReportsCalendar.jsx), [FeedbackReplies.jsx](Code/frontend/src/features/reports/FeedbackReplies.jsx), [GradesPage.jsx](Code/frontend/src/features/grades/GradesPage.jsx).
- Giảng viên được phân công tạo đợt báo cáo; người đào tạo chỉ chỉnh sửa đợt đã có. Hỗ trợ xem lịch hạn nộp (ngày/tuần/tháng), lọc theo trạng thái nộp, tải lên PDF/DOC/DOCX/ZIP (tối đa 100 MB, lưu ngoài truy cập trực tiếp tại `Code/Backend/storage/reports`), đính kèm URL (`attachment_link`) và tải tệp phiên bản (`download`).
- Mỗi giảng viên chỉ nhập một điểm (0–10, tối đa hai chữ số thập phân) cho mỗi đợt báo cáo; có thể sửa điểm đã nhập, kể cả khi nhóm nộp phiên bản mới. Khi gửi/sửa điểm, tất cả thành viên đang hoạt động trong nhóm nhận thông báo. Sinh viên có thể phản hồi nhận xét (`reply_feedback`); giảng viên viết nhận xét nhận thông báo kèm tên nhóm thực hiện.
- Điểm tổng kết tại `/reports?tab=grades` (`/grades` tự chuyển hướng sang route này) tính trung bình các điểm giảng viên của từng đợt, rồi trung bình các đợt đã chấm; không gộp với điểm bảo vệ.

### 6.7. Hội đồng và lịch bảo vệ

- Backend API [defense.php](Code/Backend/defense.php) (tài liệu tham khảo tại [docs/api-defense-for-m1.md](docs/api-defense-for-m1.md)) và các bảng `defense_councils`, `defense_council_members`, `defense_schedules`, `final_grades` đã sẵn sàng; điểm bảo vệ đã công bố hiển thị ở tab **Điểm tổng kết**.
- Giao diện React riêng để tạo hội đồng, xếp lịch và nhập điểm bảo vệ hiện chưa được gắn vào menu/router.

### 6.8. Thông báo

- API: [notifications.php](Code/Backend/notifications.php) (`GET notifications`, `PATCH read/read_all`).
- Giao diện: [NotificationsPage.jsx](Code/frontend/src/features/notifications/NotificationsPage.jsx).
- Thông báo trong hệ thống được tạo cho phân công giảng viên (liệt kê nhóm và đề tài), nhiệm vụ, nhận xét/điểm báo cáo, phản hồi của sinh viên (hiển thị nhóm) và lịch bảo vệ. Mục **Thông báo** có chấm đỏ khi còn thông báo chưa đọc; có thể đánh dấu từng thông báo hoặc tất cả là đã đọc. Email hiện được dùng khi quản trị viên đặt lại mật khẩu; chưa hỗ trợ push notification.

### 6.9. Chatbot FAQ & Gemini AI

- API: [chatbot.php](Code/Backend/chatbot.php), [chatbot_context.php](Code/Backend/chatbot_context.php), [chatbot_message_times.php](Code/Backend/chatbot_message_times.php), [gemini_service.php](Code/Backend/gemini_service.php).
- Giao diện: [ChatbotWidget.jsx](Code/frontend/src/features/chatbot/ChatbotWidget.jsx) (nút nổi trên mọi trang sau đăng nhập; route `/chatbot` chuyển hướng về `/dashboard` và tự mở khung chat), [faqSuggestions.js](Code/frontend/src/features/chatbot/faqSuggestions.js).
- Hỗ trợ gợi ý FAQ theo từ khóa đang gõ, hội thoại nhiều phiên phân nhóm theo thời gian (`Hôm nay`, `7 ngày qua`, `Cũ hơn`), ngữ cảnh dữ liệu thật theo quyền người dùng, gọi Gemini API và nút báo câu trả lời chưa đúng (`answer_feedback`). Giao diện quản trị FAQ cho giảng viên chưa gắn route riêng (hiện có ở API `manage_faqs`, `create_faq`, `update_faq`).

### 6.10. Dashboard tổng quan

- Giao diện: [DashboardPage.jsx](Code/frontend/src/features/dashboard/DashboardPage.jsx).
- Hiển thị số liệu phù hợp theo vai trò: sinh viên/giảng viên xem số nhóm trong phạm vi làm việc (nhóm được phân công với giảng viên), nhiệm vụ đang mở và hạn gần nhất; người đào tạo xem số đề tài mở, đợt hoạt động và tổng đề tài; quản trị viên xem thêm tổng số tài khoản.

---

<a id="muc-7"></a>

## 🛠️ 7. CÔNG NGHỆ SỬ DỤNG

| Công nghệ | Vai trò |
|---|---|
| PHP 8.x | Xử lý REST/JSON API phía máy chủ |
| MySQL / MariaDB | Lưu trữ dữ liệu, view và trigger nghiệp vụ |
| React 19 & JSX | Xây dựng giao diện SPA theo module |
| React Router 7 | Định tuyến và bảo vệ route theo vai trò |
| Axios | Gửi HTTP request, tự động gắn `X-CSRF-Token` |
| Vite 8 | Development server, proxy API và build production |
| Google Gemini API | Trả lời hội thoại chatbot kết hợp FAQ và ngữ cảnh |
| oxlint & Node test runner | Kiểm tra chất lượng mã nguồn và unit test frontend |
| Apache (XAMPP) | Máy chủ web phục vụ PHP API và bản build frontend |

---

<a id="muc-8"></a>

## 🏗️ 8. KIẾN TRÚC HỆ THỐNG

### 8.1. Các tầng trong mã nguồn hiện tại

- **Presentation Layer (`Code/frontend/src`)**: React 19, Vite 8, định tuyến tại [routes/index.jsx](Code/frontend/src/routes/index.jsx), trạng thái đăng nhập tại [AuthContext.jsx](Code/frontend/src/contexts/AuthContext.jsx), lớp gọi API và chuyển đổi `snake_case ↔ camelCase` tại `src/api/*Api.js` (kèm mock mode `VITE_USE_MOCK=true` phục vụ demo UI).
- **Application Layer (`Code/Backend`)**: Các endpoint PHP theo từng miền nghiệp vụ dùng chung bộ kiểm tra xác thực, vai trò và CSRF tại [api_common.php](Code/Backend/api_common.php).
- **Data Layer**: Kết nối PDO dùng chung tại [Code/Backend/database.php](Code/Backend/database.php); các schema, view và trigger nằm trong `database/`. Truy vấn sử dụng prepared statements và transaction (`FOR UPDATE`).
- **Chatbot Service**: [chatbot.php](Code/Backend/chatbot.php) kết hợp [chatbot_context.php](Code/Backend/chatbot_context.php) và [gemini_service.php](Code/Backend/gemini_service.php) gọi Gemini API qua PHP cURL ở phía server (không lộ API key ra trình duyệt).

### 8.2. Luồng xử lý tổng quát

1. Trình duyệt tải giao diện React (từ Vite dev server hoặc bản build `Code/frontend/dist/`).
2. Axios gửi yêu cầu kèm cookie phiên PHP (`withCredentials: true`); với `POST`/`PATCH`/`DELETE`, interceptor tự lấy và đính kèm header `X-CSRF-Token` từ `groups.php?action=csrf`.
3. Endpoint PHP gọi `apiRequireActor()` để xác thực người dùng đang hoạt động trực tiếp từ DB.
4. Backend kiểm tra quyền theo vai trò và quyền sở hữu trên từng bản ghi, thực thi truy vấn PDO hoặc transaction, trả về JSON dạng `{ "data": ... }` hoặc `{ "error": "..." }`.

---

<a id="muc-9"></a>

## 📁 9. CẤU TRÚC THƯ MỤC

```text
EduProjectHub/
│
├── Code/
│   ├── Backend/                  # PHP JSON APIs
│   │   ├── config/local.php      # Cấu hình Gemini và email (không commit bí mật)
│   │   ├── database.php          # Kết nối PDO dùng chung
│   │   ├── mail_service.php      # Gửi email qua SMTP hoặc PHP mail()
│   │   ├── api_common.php        # Auth, phân quyền vai trò, CSRF, helper chung
│   │   ├── auth.php              # Đăng nhập, đăng xuất, me, hồ sơ, đổi mật khẩu
│   │   ├── users.php             # Quản lý tài khoản (Admin)
│   │   ├── semesters.php         # Quản lý đợt đồ án
│   │   ├── topics.php            # Quản lý & đăng ký đề tài
│   │   ├── groups.php            # Nhóm, thành viên, lời mời, yêu cầu, phân công GV
│   │   ├── tasks.php             # Nhiệm vụ nhóm
│   │   ├── progress.php          # Tiến độ nhóm và thành viên
│   │   ├── reports.php           # Báo cáo, tải tệp, nhận xét, trả lời, điểm
│   │   ├── report_scores.php     # Tính điểm trung bình báo cáo theo nhóm
│   │   ├── defense.php           # API hội đồng, lịch bảo vệ và điểm tổng kết
│   │   ├── notifications.php     # Thông báo người dùng
│   │   ├── chatbot.php           # Chatbot FAQ + Gemini + answer_feedback
│   │   ├── chatbot_context.php   # Ngữ cảnh dữ liệu theo quyền cho chatbot
│   │   ├── chatbot_message_times.php
│   │   └── gemini_service.php    # Gọi Google Gemini API qua cURL
│   └── frontend/                 # Ứng dụng React/Vite
│       ├── public/.htaccess      # Rewrite SPA khi chạy dưới Apache
│       └── src/
│           ├── api/              # Services gọi API + mock/* + *.test.js
│           ├── components/       # ProtectedRoute, RoleRoute, PageHeading, StatCard
│           ├── config/runtime.js # Kiểm soát mock mode
│           ├── contexts/         # AuthContext
│           ├── features/         # auth, chatbot, dashboard, grades, notifications,
│           │                     # profile, progress, reports, semesters, tasks, teams, topics, users
│           ├── layouts/          # MainLayout (menu + ChatbotWidget)
│           ├── routes/           # AppRoutes
│           ├── styles/           # CSS tokens và giao diện
│           └── utils/roles.js    # Định nghĩa vai trò và quyền hiển thị
├── database/
│   ├── README.md                 # Hướng dẫn nạp DB, API contract và quy tắc phân quyền
│   ├── filetong/                 # Gói SQL trọn bộ eduprojecthub-xampp.sql cho DB mới
│   ├── Tai_khoan.sql             # Database & bảng users
│   ├── quan_ly_do_an.sql         # project_rounds
│   ├── quan_ly_nhom.sql          # student_groups
│   ├── quan_ly_thanh_vien.sql    # group_members
│   ├── quan_ly_loi_moi.sql       # group_invitations
│   ├── quan_ly_yeu_cau.sql       # group_requests
│   ├── phan_cong_giang_vien.sql  # group_lecturers
│   ├── quan_ly_nhiem_vu.sql      # tasks
│   ├── kiem_tra_tien_do.sql      # Trigger kiểm tra nghiệp vụ nhóm/thành viên
│   ├── tao_view.sql              # Views vw_group_list, vw_group_member_details
│   ├── bao_cao_do_an.sql         # reports, report_versions, report_feedback, replies
│   ├── bao_ve_diem_so.sql        # defense_councils, schedules, final_grades
│   ├── chatbot-faqs.sql          # chatbot_faqs, chat_sessions, chat_messages
│   ├── quan_ly_de_tai.sql        # Đề tài, đăng ký, đề xuất và thông báo
│   ├── kiem_thu.sql              # Truy vấn kiểm thử tham khảo
│   └── upgrade-*.sql             # Các script nâng cấp cho DB cũ
├── docs/                         # requirements.md, system-architecture.md, database-design.md,
│                                 # user-manual.md, api-defense-for-m1.md
├── tests/                        # test-cases.md, m2-qa/test-plan.md, *.test.php
├── LICENSE                       # Giấy phép MIT
└── README.md
```

---

<a id="muc-10"></a>

## 🗄️ 10. THIẾT KẾ CƠ SỞ DỮ LIỆU

Cơ sở dữ liệu `eduprojecthub` dùng charset `utf8mb4` và engine `InnoDB`. Thứ tự cài đặt chi tiết, các migration nâng cấp và quy tắc phân quyền xem tại [database/README.md](database/README.md).

### 10.1. Các bảng dữ liệu chính

| Bảng | Mục đích |
|---|---|
| `users` | Tài khoản, `username`, `student_code`, hồ sơ và 5 vai trò hệ thống |
| `project_rounds` | Học kỳ / đợt đồ án và giới hạn số thành viên |
| `project_topics`, `topic_registrations` | Đề tài đồ án và đăng ký đề tài theo nhóm |
| `student_groups`, `group_members` | Nhóm đồ án (`forming`, `active`, `completed`, `dissolved`) và lịch sử thành viên |
| `group_invitations`, `group_requests` | Lời mời (kèm `invite_code`) và yêu cầu tham gia nhóm |
| `group_lecturers` | Phân công giảng viên hướng dẫn theo nhóm |
| `tasks` | Nhiệm vụ, người phụ trách, hạn hoàn thành và trạng thái |
| `reports`, `report_versions`, `report_feedback`, `report_feedback_replies` | Đợt báo cáo, phiên bản nộp (tệp + liên kết), nhận xét/điểm và phản hồi |
| `defense_councils`, `defense_council_members`, `defense_schedules`, `final_grades` | Hội đồng, lịch bảo vệ và điểm tổng kết |
| `notifications` | Thông báo người dùng phát sinh theo sự kiện |
| `chatbot_faqs` | Câu hỏi thường gặp theo `visibility` từng vai trò |
| `chat_sessions`, `chat_messages` | Phiên hội thoại chatbot, nội dung tin nhắn và `answer_feedback` |

### 10.2. Nguyên tắc thiết kế

- Dùng khóa chính `BIGINT UNSIGNED AUTO_INCREMENT`, khóa ngoại `ON UPDATE CASCADE` và quy tắc xóa phù hợp (`RESTRICT`/`CASCADE`/`SET NULL`).
- Không xóa vật lý lịch sử thành viên hay nhóm đã giải tán (`group_members.status = 'removed'`, `student_groups.status = 'dissolved'`, `dissolved_at`).
- Ràng buộc dữ liệu ở cả tầng SQL (`CHECK`, `UNIQUE`, triggers) và tầng PHP (PDO prepared statements + transactions `FOR UPDATE`).

---

<a id="muc-11"></a>

## 🔄 11. QUY TRÌNH NGHIỆP VỤ

### 11.1. Quy trình chuẩn bị đợt, đề tài và lập nhóm

1. Người đào tạo tạo đợt đồ án (`open`); người đào tạo hoặc giảng viên tạo đề tài.
2. Sinh viên đăng nhập, tạo nhóm mới (tự nâng vai trò thành Trưởng nhóm) hoặc gửi yêu cầu tham gia bằng mã nhóm / chấp nhận lời mời từ trưởng nhóm.
3. Giảng viên, quản trị viên và người đào tạo theo dõi các nhóm mới tạo và các nhóm đã giải tán tại mục **Nhóm**.
4. Người đào tạo phân công giảng viên cho các nhóm chưa giải tán, mỗi giảng viên tối đa 3 nhóm; giảng viên nhận thông báo tên nhóm và đề tài được giao.
5. Trưởng nhóm đăng ký đề tài đang mở cho nhóm; đăng ký hợp lệ được xác nhận ngay. Đề xuất đề tài mới được gửi để người đào tạo xét duyệt.

### 11.2. Quy trình thực hiện đồ án và đánh giá

1. Trưởng nhóm hoặc giảng viên được phân công tạo và chỉnh sửa nhiệm vụ cho thành viên nhóm.
2. Thành viên thực hiện nhiệm vụ và cập nhật trạng thái; nhóm theo dõi tiến độ tổng hợp và nhiệm vụ quá hạn tại mục **Tiến độ**.
3. Giảng viên được phân công tạo đợt báo cáo; người đào tạo có thể chỉnh sửa đợt đã có. Sinh viên/trưởng nhóm xem lịch hạn nộp, tải lên tệp báo cáo hoặc liên kết đính kèm.
4. Giảng viên nhận xét và nhập một điểm cho mỗi đợt báo cáo; có thể sửa điểm. Nhóm nhận thông báo khi điểm được gửi/cập nhật; sinh viên có thể phản hồi và giảng viên nhận thông báo kèm tên nhóm.
5. Điểm trung bình báo cáo và điểm tổng kết bảo vệ đã công bố hiển thị tại **Báo cáo → Điểm tổng kết**.

### 11.3. Quy trình sử dụng chatbot

1. Người dùng bấm nút chat ở góc dưới bên phải (trên mọi trang sau khi đăng nhập).
2. Khi nhập câu hỏi, giao diện gợi ý nhanh các FAQ phù hợp theo vai trò.
3. Backend gửi FAQ đã công bố, ngữ cảnh dữ liệu hợp lệ của người dùng và lịch sử hội thoại tới Gemini API.
4. Chatbot trả lời, lưu lịch sử theo phiên và cho phép người dùng đánh dấu câu trả lời chưa đúng để cải thiện dữ liệu.

---

<a id="muc-12"></a>

## 🔐 12. BẢO MẬT HỆ THỐNG

- Mật khẩu lưu dưới dạng băm (`password_hash()` / `password_verify()`), không trả về qua API.
- Xác thực phiên qua PHP session cookie (`HttpOnly`, `SameSite=Lax`, `Secure` khi HTTPS); `session_regenerate_id(true)` khi đăng nhập.
- Bảo vệ mọi thao tác `POST`/`PATCH`/`DELETE` bằng `X-CSRF-Token`.
- Kiểm tra vai trò và quyền truy cập dữ liệu ở backend từ DB cho từng request; không tin cậy dữ liệu vai trò lưu trên trình duyệt.
- Truy vấn CSDL hoàn toàn bằng PDO prepared statements.
- Kiểm tra MIME, phần mở rộng (`pdf`, `doc`, `docx`, `zip`) và dung lượng tệp (tối đa 100 MB); tệp lưu ngoài web access tại `Code/Backend/storage/reports` và tải qua `reports.php?action=download`.
- API key Gemini và thông tin SMTP nên được cấu hình bằng biến môi trường phía server, không đưa vào frontend hay commit bí mật lên Git. `Code/Backend/config/local.php` là file được Git theo dõi.

---

<a id="muc-13"></a>

## 💻 13. CÀI ĐẶT VÀ CHẠY DỰ ÁN

### 13.1. Yêu cầu môi trường

- XAMPP (Apache + PHP 8.x có bật cURL + MySQL/MariaDB).
- Node.js & npm.

### 13.2. Thiết lập mã nguồn và cơ sở dữ liệu

1. Đặt repository tại thư mục web root của Apache (ví dụ `C:\xampp\htdocs\EduProjectHub` hoặc `D:\xamp\htdocs\EduProjectHub`, hoặc tạo directory junction tới thư mục dự án).
2. Bật **Apache** và **MySQL** trong XAMPP.
3. Với cài đặt mới, mở `http://localhost/phpmyadmin`, chọn **Import** từ trang chủ phpMyAdmin và import [database/filetong/eduprojecthub-xampp.sql](database/filetong/eduprojecthub-xampp.sql). Không import gói này vào CSDL đang có dữ liệu; sao lưu và làm theo hướng dẫn CSDL hiện có tại [database/README.md](database/README.md).
4. Backend dùng [Code/Backend/database.php](Code/Backend/database.php). Mặc định XAMPP: `DB_HOST=localhost`, `DB_PORT=3306`, `DB_NAME=eduprojecthub`, `DB_USER=root`, `DB_PASSWORD` rỗng. Nếu khác, cấu hình các biến môi trường cho Apache; production phải dùng tài khoản CSDL riêng.
5. *(Tùy chọn)* Cấu hình `GEMINI_API_KEY` cho chatbot. Để gửi email khi quản trị viên đặt lại mật khẩu, cấu hình SMTP qua `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` và `APP_URL`, hoặc cấu hình dịch vụ gửi mail của PHP. Không commit thông tin bí mật.

### 13.3. Chạy Frontend (Chế độ phát triển hoặc Production build)

Mở PowerShell tại thư mục repository:

```powershell
cd Code\frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

- Truy cập URL Vite in trên terminal (mặc định `http://localhost:5173`). Proxy trong `vite.config.js` chuyển tiếp `/EduProjectHub/Code/Backend` tới `http://localhost` (cổng 80).
- Để chạy bản build trực tiếp qua Apache, từ thư mục `Code\frontend`:

```powershell
Copy-Item .env.example .env.production
npm run build
```

Sau đó mở `http://localhost/EduProjectHub/Code/frontend/dist/`. Nếu triển khai tại đường dẫn khác, cấu hình `VITE_API_URL`, base của Vite và Apache rewrite phù hợp trước khi build; xem [Code/frontend/README.md](Code/frontend/README.md). Khi kiểm thử nhiều vai trò cùng lúc, dùng cửa sổ ẩn danh hoặc trình duyệt riêng vì phiên đăng nhập dùng chung cookie.

### 13.4. Tài khoản ban đầu

Gói SQL cài đặt mới chỉ tạo tài khoản `admin` với mật khẩu `123456`; đăng nhập tại `/admin-login` để tạo các tài khoản khác. Đổi mật khẩu mặc định trước khi đưa hệ thống lên mạng. Tài khoản mock ở frontend chỉ dùng khi bật `VITE_USE_MOCK=true` trong môi trường phát triển, không phải tài khoản CSDL.

---

<a id="muc-14"></a>

## 🧪 14. KIỂM THỬ

### 14.1. Kiểm thử tự động hiện có

- **Kiểm tra cú pháp PHP:**
  ```powershell
  Get-ChildItem Code\Backend -Filter *.php -Recurse | ForEach-Object { php -l $_.FullName }
  ```
- **Kiểm thử PHP** (kiểm tra yêu cầu cụ thể trong từng file):
  ```powershell
  php tests\chatbot-message-times.test.php
  php tests\report-scores.test.php
  ```
- **Lint, build và unit test Frontend:**
  ```powershell
  cd Code\frontend
  npm run lint
  npm run build
  node --test --test-concurrency=1 src/api/teamApi.test.js src/api/reportApi.test.js src/features/reports/ReportsCalendar.test.js src/features/chatbot/ChatbotWidget.test.js
  ```

### 14.2. Kiểm thử chức năng & QA thủ công

Kế hoạch và bộ kịch bản kiểm thử chi tiết theo từng vai trò (xác thực, phân quyền API, đề tài, nhóm, nhiệm vụ, nộp tệp, bảo mật CSRF/SQLi, chatbot) được lưu tại:

- [tests/test-cases.md](tests/test-cases.md)
- [tests/m2-qa/test-plan.md](tests/m2-qa/test-plan.md)
- [database/kiem_thu.sql](database/kiem_thu.sql)

---

<a id="muc-15"></a>

## 🗺️ 15. LỘ TRÌNH VÀ TRẠNG THÁI DỰ ÁN

### Trạng thái triển khai hiện tại

- [x] Khởi tạo repository, cấu trúc thư mục và giấy phép MIT ([LICENSE](LICENSE)).
- [x] Hoàn thiện tài liệu đặc tả, thiết kế CSDL và hướng dẫn sử dụng (`docs/`, [database/README.md](database/README.md), [README.md](README.md)).
- [x] Thiết kế và đóng gói CSDL MySQL (`database/` và `database/filetong/eduprojecthub-xampp.sql`).
- [x] Đăng nhập 3 cổng, hồ sơ cá nhân, đổi mật khẩu và quản lý tài khoản.
- [x] Quản lý đợt đồ án, đề tài và đăng ký đề tài.
- [x] Quản lý nhóm sinh viên, xin vào nhóm bằng mã nhóm, theo dõi nhóm mới tạo/đã xóa và phân công giảng viên (tối đa 3 nhóm/giảng viên).
- [x] Quản lý nhiệm vụ (tạo/sửa/đổi trạng thái/xóa) và theo dõi tiến độ.
- [x] Lịch báo cáo, nộp tệp + liên kết, tải tệp, nhận xét/chấm điểm (mỗi giảng viên một điểm/đợt, có thể sửa), phản hồi nhận xét và xem điểm tổng kết.
- [x] Hệ thống thông báo theo sự kiện, chấm đỏ chưa đọc, thông tin nhóm/đề tài phân công và tên nhóm trong thông báo phản hồi báo cáo.
- [x] Chatbot widget tích hợp FAQ + Gemini API + ngữ cảnh người dùng + phản hồi câu trả lời chưa đúng.
- [ ] Gắn giao diện React cho quản lý hội đồng/lịch bảo vệ (`defense.php`) và quản trị FAQ (`chatbot.php`).
- [ ] Hoàn tất chạy toàn bộ bộ kiểm thử thủ công E2E với XAMPP/MySQL và chuẩn bị triển khai production.

### Định hướng phát triển tiếp theo

- Giao diện quản lý hội đồng, lịch bảo vệ và chấm điểm bảo vệ kết nối `defense.php`.
- Giao diện quản trị FAQ cho giảng viên.
- Chatbot AI tra cứu nội dung tài liệu báo cáo đính kèm (RAG).
- Nhắc hạn nộp báo cáo/nhiệm vụ tự động qua email.
- Nhật ký hoạt động (`audit_logs`), thống kê chuyên sâu theo học kỳ và xuất báo cáo tổng kết.
- Sao lưu/khôi phục dữ liệu tự động và mở rộng kiểm thử tích hợp tự động.

---

<a id="muc-16"></a>

## 🤝 16. HƯỚNG DẪN ĐÓNG GÓP

1. Tạo nhánh mới từ `Demo` theo quy ước (`feature/...`, `fix/...`, `docs/...`).
2. Thực hiện thay đổi và chạy lint/build/test trước khi tạo Pull Request.
3. Không commit mật khẩu, thông tin kết nối thật, dữ liệu sinh viên thật hoặc Gemini API key; ưu tiên dùng biến môi trường phía server.
4. Cập nhật tài liệu (`README.md`, `database/README.md`, `docs/`) khi thay đổi API, schema hoặc quyền hạn.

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
