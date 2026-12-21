# Bộ Sơ Đồ Hệ Thống EduProjectHub (PlantUML)

Tài liệu này tổng hợp đầy đủ **35 sơ đồ** (**ERD**, **Use Case**, **Flowchart**, **Activity** và **Sequence**) theo cú pháp **PlantUML** (`@startuml ... @enduml`). Các **sơ đồ tổng quát** (`1.1`, `2.1`, `3.1`, `4.1`, `5.1`) đã được **tối ưu bố cục** (gom nhóm màu sắc rõ ràng, phân tầng đều đặn, căn chỉnh `nodesep`/`ranksep`, giảm rối dây nối) để dễ dàng quan sát và chèn vào báo cáo.

> **Mẹo xem trong VS Code:** Cài extension **PlantUML**, cấu hình `plantuml.render = PlantUMLServer` và `plantuml.server = https://www.plantuml.com/plantuml`, sau đó đặt con trỏ vào bên trong từng khối `@startuml ... @enduml` và nhấn **`Alt + D`**.

## Mục lục

1. [ERD — Sơ đồ thực thể liên kết](#1-erd--sơ-đồ-thực-thể-liên-kết) (7 sơ đồ)

2. [Use Case — Biểu đồ ca sử dụng](#2-use-case--biểu-đồ-ca-sử-dụng) (6 sơ đồ)

3. [Flowchart — Lưu đồ nghiệp vụ](#3-flowchart--lưu-đồ-nghiệp-vụ) (6 sơ đồ)

4. [Activity — Biểu đồ hoạt động](#4-activity--biểu-đồ-hoạt-động) (5 sơ đồ)

5. [Sequence — Biểu đồ tuần tự](#5-sequence--biểu-đồ-tuần-tự) (11 sơ đồ)

## 1. ERD — Sơ đồ thực thể liên kết

### 1.1. ERD tổng quát (24 bảng trong `eduprojecthub`) — *Đã tối ưu bố cục*

```plantuml
@startuml
title ERD TỔNG QUÁT HỆ THỐNG EDUPROJECTHUB (24 BẢNG)
top to bottom direction
hide circle
hide members
skinparam linetype ortho
skinparam nodesep 60
skinparam ranksep 75
skinparam shadowing false
skinparam roundcorner 8
skinparam padding 6
skinparam class {
  BackgroundColor #FFFFFF
  BorderColor #475569
  FontSize 12
  FontStyle bold
}
skinparam package {
  FontSize 13
  FontStyle bold
  BorderThickness 1.5
}

package "1. Lõi: Tài khoản, Đợt đồ án & Nhóm" #EFF6FF {
  entity "users" as users
  entity "project_rounds" as project_rounds
  entity "student_groups" as student_groups
  entity "group_members" as group_members
  entity "group_invitations" as group_invitations
  entity "group_requests" as group_requests
  entity "group_lecturers" as group_lecturers
}

package "2. Đề tài & Đăng ký" #F0FDF4 {
  entity "project_topics" as project_topics
  entity "topic_registrations" as topic_registrations
  entity "topic_suggestions" as topic_suggestions
}

package "3. Nhiệm vụ & Thông báo" #FFFBEB {
  entity "tasks" as tasks
  entity "notifications" as notifications
}

package "4. Báo cáo & Phản hồi" #FAF5FF {
  entity "reports" as reports
  entity "report_versions" as report_versions
  entity "report_feedback" as report_feedback
  entity "report_feedback_replies" as report_feedback_replies
}

package "5. Hội đồng & Điểm tổng kết" #FEF2F2 {
  entity "defense_councils" as defense_councils
  entity "defense_council_members" as defense_council_members
  entity "defense_schedules" as defense_schedules
  entity "defense_scores" as defense_scores
  entity "final_grades" as final_grades
}

package "6. Chatbot AI" #ECFEFF {
  entity "chatbot_faqs" as chatbot_faqs
  entity "chat_sessions" as chat_sessions
  entity "chat_messages" as chat_messages
}

' Nội bộ cụm 1 (Lõi)
project_rounds ||--o{ student_groups
users ||--o{ student_groups : "trưởng nhóm / tạo"
student_groups ||--o{ group_members
users ||--o{ group_members
student_groups ||--o{ group_invitations
users ||--o{ group_invitations : "mời / được mời"
student_groups ||--o{ group_requests
users ||--o{ group_requests : "gửi / duyệt"
student_groups ||--o{ group_lecturers
users ||--o{ group_lecturers : "GV / phân công"

' Cụm 2 (Đề tài)
project_rounds ||--o{ project_topics
users |o--o{ project_topics : "GVHD / tạo"
project_topics ||--o{ topic_registrations
student_groups ||--o{ topic_registrations
project_rounds ||--o{ topic_suggestions
student_groups ||--o{ topic_suggestions
project_topics |o--o{ topic_suggestions : "tạo từ"

' Cụm 3 (Nhiệm vụ & Thông báo)
student_groups ||--o{ tasks
users |o--o{ tasks : "giao / tạo"
users ||--o{ notifications : "nhận / tác nhân"

' Cụm 4 (Báo cáo)
student_groups ||--o{ reports
reports ||--o{ report_versions
report_versions ||--o{ report_feedback
report_feedback ||--o{ report_feedback_replies

' Cụm 5 (Bảo vệ & Điểm)
project_rounds ||--o{ defense_councils
defense_councils ||--o{ defense_council_members
users ||--o{ defense_council_members
defense_councils ||--o{ defense_schedules
student_groups ||--o{ defense_schedules
defense_schedules ||--o{ defense_scores
student_groups ||--o{ final_grades
users ||--o{ final_grades

' Cụm 6 (Chatbot)
users |o--o{ chatbot_faqs : "tạo"
users ||--o{ chat_sessions
chat_sessions ||--o{ chat_messages
@enduml
```

### 1.2. ERD đơn lẻ: Tài khoản, Đợt đồ án & Nhóm

```plantuml
@startuml
left to right direction
hide circle
skinparam linetype ortho
skinparam nodesep 55
skinparam ranksep 85
skinparam shadowing false
skinparam roundcorner 6
skinparam class {
  BackgroundColor #F8FAFC
  BorderColor #334155
  HeaderBackgroundColor #E2E8F0
  FontSize 12
}

entity "users" as users {
  * id : bigint <<PK>>
  --
  username : varchar <<UK>>
  student_code : varchar <<UK>>
  full_name : varchar
  email : varchar <<UK>>
  phone : varchar
  department : varchar
  avatar_url : varchar
  password_hash : varchar
  role : enum
  account_status : enum
  last_login_at : datetime
  created_at : timestamp
  updated_at : timestamp
}

entity "project_rounds" as project_rounds {
  * id : bigint <<PK>>
  --
  round_code : varchar <<UK>>
  round_name : varchar
  semester : varchar
  academic_year : varchar
  start_date : date
  end_date : date
  min_members : tinyint
  max_members : tinyint
  status : enum
  created_at : timestamp
}

entity "student_groups" as student_groups {
  * id : bigint <<PK>>
  --
  group_code : varchar
  group_name : varchar
  description : text
  project_round_id : bigint <<FK>>
  leader_user_id : bigint <<FK>>
  created_by : bigint <<FK>>
  status : enum
  created_at : timestamp
  updated_at : timestamp
  dissolved_at : datetime
}

entity "group_members" as group_members {
  * id : bigint <<PK>>
  --
  group_id : bigint <<FK>>
  user_id : bigint <<FK>>
  member_role : enum
  status : enum
  joined_at : datetime
  left_at : datetime
  note : varchar
}

entity "group_invitations" as group_invitations {
  * id : bigint <<PK>>
  --
  group_id : bigint <<FK>>
  invited_user_id : bigint <<FK>>
  invited_by : bigint <<FK>>
  invite_code : char <<UK>>
  message : varchar
  status : enum
  sent_at : timestamp
  responded_at : datetime
  expires_at : datetime
}

entity "group_requests" as group_requests {
  * id : bigint <<PK>>
  --
  group_id : bigint <<FK>>
  user_id : bigint <<FK>>
  message : varchar
  status : enum
  requested_at : timestamp
  reviewed_by : bigint <<FK>>
  reviewed_at : datetime
  review_note : varchar
}

entity "group_lecturers" as group_lecturers {
  * id : bigint <<PK>>
  --
  group_id : bigint <<FK>>
  lecturer_user_id : bigint <<FK>>
  assigned_by : bigint <<FK>>
  assigned_at : timestamp
}

project_rounds ||--o{ student_groups : "project_round_id"
users ||--o{ student_groups : "leader_user_id"
users ||--o{ student_groups : "created_by"
student_groups ||--o{ group_members : "group_id"
users ||--o{ group_members : "user_id"
student_groups ||--o{ group_invitations : "group_id"
users ||--o{ group_invitations : "invited_user_id"
users ||--o{ group_invitations : "invited_by"
student_groups ||--o{ group_requests : "group_id"
users ||--o{ group_requests : "user_id"
users |o--o{ group_requests : "reviewed_by"
student_groups ||--o{ group_lecturers : "group_id"
users ||--o{ group_lecturers : "lecturer_user_id"
users ||--o{ group_lecturers : "assigned_by"
@enduml
```

### 1.3. ERD đơn lẻ: Đề tài, Gợi ý & Đăng ký đề tài

```plantuml
@startuml
left to right direction
hide circle
skinparam linetype ortho
skinparam nodesep 55
skinparam ranksep 85
skinparam shadowing false
skinparam roundcorner 6
skinparam class {
  BackgroundColor #F8FAFC
  BorderColor #334155
  HeaderBackgroundColor #E2E8F0
  FontSize 12
}

entity "project_rounds" as project_rounds {
  * id : bigint <<PK>>
  --
  round_code : varchar <<UK>>
  round_name : varchar
}

entity "users" as users {
  * id : bigint <<PK>>
  --
  full_name : varchar
  role : enum
}

entity "student_groups" as student_groups {
  * id : bigint <<PK>>
  --
  group_code : varchar
  group_name : varchar
}

entity "project_topics" as project_topics {
  * id : bigint <<PK>>
  --
  project_round_id : bigint <<FK>>
  topic_code : varchar
  title : varchar
  description : text
  supervisor_user_id : bigint <<FK>>
  max_groups : smallint
  status : enum
  created_by : bigint <<FK>>
  created_at : timestamp
  updated_at : timestamp
}

entity "topic_registrations" as topic_registrations {
  * id : bigint <<PK>>
  --
  topic_id : bigint <<FK>>
  group_id : bigint <<FK>>
  registered_by : bigint <<FK>>
  status : enum
  note : varchar
  reviewed_by : bigint <<FK>>
  reviewed_at : datetime
  created_at : timestamp
  updated_at : timestamp
}

entity "topic_suggestions" as topic_suggestions {
  * id : bigint <<PK>>
  --
  project_round_id : bigint <<FK>>
  group_id : bigint <<FK>>
  suggested_by : bigint <<FK>>
  topic_code : varchar
  title : varchar
  description : text
  status : enum
  review_note : varchar
  reviewed_by : bigint <<FK>>
  created_topic_id : bigint <<FK>>
  reviewed_at : datetime
  created_at : timestamp
  updated_at : timestamp
}

project_rounds ||--o{ project_topics : "project_round_id"
users |o--o{ project_topics : "supervisor_user_id"
users ||--o{ project_topics : "created_by"
project_topics ||--o{ topic_registrations : "topic_id"
student_groups ||--o{ topic_registrations : "group_id"
users ||--o{ topic_registrations : "registered_by"
users |o--o{ topic_registrations : "reviewed_by"
project_rounds ||--o{ topic_suggestions : "project_round_id"
student_groups ||--o{ topic_suggestions : "group_id"
users ||--o{ topic_suggestions : "suggested_by"
users |o--o{ topic_suggestions : "reviewed_by"
project_topics |o--o{ topic_suggestions : "created_topic_id"
@enduml
```

### 1.4. ERD đơn lẻ: Nhiệm vụ & Thông báo

```plantuml
@startuml
left to right direction
hide circle
skinparam linetype ortho
skinparam nodesep 55
skinparam ranksep 85
skinparam shadowing false
skinparam roundcorner 6
skinparam class {
  BackgroundColor #F8FAFC
  BorderColor #334155
  HeaderBackgroundColor #E2E8F0
  FontSize 12
}

entity "student_groups" as student_groups {
  * id : bigint <<PK>>
  --
  group_name : varchar
}

entity "users" as users {
  * id : bigint <<PK>>
  --
  full_name : varchar
}

entity "tasks" as tasks {
  * id : bigint <<PK>>
  --
  group_id : bigint <<FK>>
  title : varchar
  description : text
  completion_criteria : text
  assigned_to : bigint <<FK>>
  created_by : bigint <<FK>>
  priority : enum
  status : enum
  due_at : datetime
  completed_at : datetime
  created_at : timestamp
  updated_at : timestamp
}

entity "notifications" as notifications {
  * id : bigint <<PK>>
  --
  user_id : bigint <<FK>>
  type : varchar
  title : varchar
  body : text
  entity_type : varchar
  entity_id : bigint
  actor_user_id : bigint <<FK>>
  is_read : tinyint
  created_at : timestamp
}

student_groups ||--o{ tasks : "group_id"
users |o--o{ tasks : "assigned_to"
users ||--o{ tasks : "created_by"
users ||--o{ notifications : "user_id"
users |o--o{ notifications : "actor_user_id"
@enduml
```

### 1.5. ERD đơn lẻ: Báo cáo, Nhận xét & Phản hồi

```plantuml
@startuml
left to right direction
hide circle
skinparam linetype ortho
skinparam nodesep 55
skinparam ranksep 85
skinparam shadowing false
skinparam roundcorner 6
skinparam class {
  BackgroundColor #F8FAFC
  BorderColor #334155
  HeaderBackgroundColor #E2E8F0
  FontSize 12
}

entity "student_groups" as student_groups {
  * id : bigint <<PK>>
  --
  group_name : varchar
}

entity "users" as users {
  * id : bigint <<PK>>
  --
  full_name : varchar
}

entity "reports" as reports {
  * id : bigint <<PK>>
  --
  group_id : bigint <<FK>>
  title : varchar
  report_type : enum
  description : text
  deadline : datetime
  status : enum
  created_by : bigint <<FK>>
  created_at : timestamp
  updated_at : timestamp
}

entity "report_versions" as report_versions {
  * id : bigint <<PK>>
  --
  report_id : bigint <<FK>>
  version_no : int
  submitted_by : bigint <<FK>>
  original_filename : varchar
  stored_filename : varchar
  mime_type : varchar
  file_size : bigint
  note : text
  attachment_link : varchar
  submitted_at : timestamp
}

entity "report_feedback" as report_feedback {
  * id : bigint <<PK>>
  --
  report_version_id : bigint <<FK>>
  lecturer_user_id : bigint <<FK>>
  content : text
  score : decimal
  created_at : timestamp
}

entity "report_feedback_replies" as report_feedback_replies {
  * id : bigint <<PK>>
  --
  feedback_id : bigint <<FK>>
  student_user_id : bigint <<FK>>
  lecturer_user_id : bigint <<FK>>
  content : text
  created_at : timestamp
}

student_groups ||--o{ reports : "group_id"
users ||--o{ reports : "created_by"
reports ||--o{ report_versions : "report_id"
users ||--o{ report_versions : "submitted_by"
report_versions ||--o{ report_feedback : "report_version_id"
users ||--o{ report_feedback : "lecturer_user_id"
report_feedback ||--o{ report_feedback_replies : "feedback_id"
users |o--o{ report_feedback_replies : "student_user_id"
users |o--o{ report_feedback_replies : "lecturer_user_id"
@enduml
```

### 1.6. ERD đơn lẻ: Hội đồng, Lịch bảo vệ & Điểm tổng kết

```plantuml
@startuml
left to right direction
hide circle
skinparam linetype ortho
skinparam nodesep 55
skinparam ranksep 85
skinparam shadowing false
skinparam roundcorner 6
skinparam class {
  BackgroundColor #F8FAFC
  BorderColor #334155
  HeaderBackgroundColor #E2E8F0
  FontSize 12
}

entity "project_rounds" as project_rounds {
  * id : bigint <<PK>>
  --
  round_name : varchar
}

entity "student_groups" as student_groups {
  * id : bigint <<PK>>
  --
  group_name : varchar
}

entity "users" as users {
  * id : bigint <<PK>>
  --
  full_name : varchar
}

entity "defense_councils" as defense_councils {
  * id : bigint <<PK>>
  --
  project_round_id : bigint <<FK>>
  name : varchar
  created_at : timestamp
}

entity "defense_council_members" as defense_council_members {
  * council_id : bigint <<PK, FK>>
  * lecturer_user_id : bigint <<PK, FK>>
  --
  council_role : enum
  assigned_at : timestamp
}

entity "defense_schedules" as defense_schedules {
  * id : bigint <<PK>>
  --
  council_id : bigint <<FK>>
  group_id : bigint <<FK>>
  defense_at : datetime
  location : varchar
  status : enum
  note : text
  created_at : timestamp
  updated_at : timestamp
}

entity "defense_scores" as defense_scores {
  * id : bigint <<PK>>
  --
  schedule_id : bigint <<FK>>
  student_user_id : bigint <<FK>>
  lecturer_user_id : bigint <<FK>>
  score : decimal
  comment : text
  graded_at : timestamp
}

entity "final_grades" as final_grades {
  * group_id : bigint <<PK, FK>>
  * student_user_id : bigint <<PK, FK>>
  --
  total_score : decimal
  status : enum
  note : text
  published_at : timestamp
  updated_at : timestamp
}

project_rounds ||--o{ defense_councils : "project_round_id"
defense_councils ||--o{ defense_council_members : "council_id"
users ||--o{ defense_council_members : "lecturer_user_id"
defense_councils ||--o{ defense_schedules : "council_id"
student_groups ||--o{ defense_schedules : "group_id"
defense_schedules ||--o{ defense_scores : "schedule_id"
users ||--o{ defense_scores : "student_user_id"
users ||--o{ defense_scores : "lecturer_user_id"
student_groups ||--o{ final_grades : "group_id"
users ||--o{ final_grades : "student_user_id"
@enduml
```

### 1.7. ERD đơn lẻ: Chatbot FAQ & Lịch sử hội thoại

```plantuml
@startuml
left to right direction
hide circle
skinparam linetype ortho
skinparam nodesep 55
skinparam ranksep 85
skinparam shadowing false
skinparam roundcorner 6
skinparam class {
  BackgroundColor #F8FAFC
  BorderColor #334155
  HeaderBackgroundColor #E2E8F0
  FontSize 12
}

entity "users" as users {
  * id : bigint <<PK>>
  --
  full_name : varchar
  role : enum
}

entity "chatbot_faqs" as chatbot_faqs {
  * id : bigint <<PK>>
  --
  question : varchar <<UK>>
  answer : text
  category : varchar
  visibility : enum
  status : enum
  created_by : bigint <<FK>>
  created_at : timestamp
  updated_at : timestamp
}

entity "chat_sessions" as chat_sessions {
  * id : bigint <<PK>>
  --
  user_id : bigint <<FK>>
  title : varchar
  created_at : timestamp
  updated_at : timestamp
}

entity "chat_messages" as chat_messages {
  * id : bigint <<PK>>
  --
  session_id : bigint <<FK>>
  sender : enum
  content : text
  answer_feedback : enum
  created_at : timestamp
}

users |o--o{ chatbot_faqs : "created_by"
users ||--o{ chat_sessions : "user_id"
chat_sessions ||--o{ chat_messages : "session_id"
@enduml
```

## 2. Use Case — Biểu đồ ca sử dụng

### 2.1. Use Case tổng quát toàn hệ thống — *Đã tối ưu bố cục*

```plantuml
@startuml
title USE CASE TỔNG QUÁT HỆ THỐNG EDUPROJECTHUB
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam nodesep 40
skinparam ranksep 110
skinparam packageStyle rectangle
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
  ArrowColor #475569
  FontSize 12
}
skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #64748B
  FontStyle bold
}

actor "Quản trị viên\n(admin)" as Admin #DBEAFE
actor "Người đào tạo\n(training_manager)" as TM #DCFCE7
actor "Giảng viên\n(lecturer)" as Lec #F3E8FF
actor "Trưởng nhóm\n(team_leader)" as Leader #FEF3C7
actor "Sinh viên\n(student)" as Stu #F1F5F9

rectangle "Hệ thống EduProjectHub" {
  package "Dùng chung" #F8FAFC {
    usecase "Đăng nhập 3 cổng / Hồ sơ / Đổi MK" as UC_Auth
    usecase "Thông báo" as UC_Noti
    usecase "Chatbot FAQ & Gemini AI" as UC_Chat
  }

  package "Quản trị & Tổ chức" #F0FDF4 {
    usecase "Quản lý tài khoản & Reset MK SMTP" as UC_Users
    usecase "Quản lý đợt đồ án" as UC_Sem
  }

  package "Nghiệp vụ đồ án" #EFF6FF {
    usecase "Quản lý, gợi ý & đăng ký đề tài" as UC_Topic
    usecase "Quản lý nhóm & phân công GV" as UC_Group
    usecase "Quản lý nhiệm vụ & tiến độ" as UC_Task
    usecase "Báo cáo, chấm điểm & phản hồi" as UC_Report
    usecase "Hội đồng, lịch bảo vệ & điểm tổng kết" as UC_Def
  }
}

' Admin
Admin --> UC_Auth
Admin --> UC_Users
Admin --> UC_Noti
Admin --> UC_Chat
Admin ..> UC_Sem : "Chỉ đọc"
Admin ..> UC_Topic : "Chỉ đọc"
Admin ..> UC_Group : "Chỉ đọc"
Admin ..> UC_Task : "Chỉ đọc"
Admin ..> UC_Report : "Chỉ đọc"
Admin ..> UC_Def : "Chỉ đọc"

' Training Manager
TM --> UC_Auth
TM --> UC_Sem
TM --> UC_Topic
TM --> UC_Group
TM --> UC_Task
TM --> UC_Report
TM --> UC_Def
TM --> UC_Noti
TM --> UC_Chat

' Lecturer
Lec --> UC_Auth
Lec ..> UC_Sem : "Chỉ đọc"
Lec ..> UC_Topic : "Chỉ đọc"
Lec ..> UC_Group : "Chỉ đọc"
Lec --> UC_Task
Lec --> UC_Report
Lec --> UC_Def
Lec --> UC_Noti
Lec --> UC_Chat

' Team Leader
Leader --> UC_Auth
Leader --> UC_Topic
Leader --> UC_Group
Leader --> UC_Task
Leader --> UC_Report
Leader --> UC_Noti
Leader --> UC_Chat

' Student
Stu --> UC_Auth
Stu --> UC_Topic
Stu --> UC_Group
Stu --> UC_Task
Stu --> UC_Report
Stu --> UC_Noti
Stu --> UC_Chat
@enduml
```

### 2.2. Use Case đơn lẻ: Xác thực, Hồ sơ & Quản lý tài khoản

```plantuml
@startuml
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam linetype ortho
skinparam nodesep 30
skinparam ranksep 85
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}

actor "Người dùng\n(5 vai trò)" as U
actor "Quản trị viên\n(admin)" as A

rectangle "Xác thực, Hồ sơ & Tài khoản" {
  usecase "Đăng nhập đúng cổng vai trò" as U1
  usecase "Đăng xuất" as U2
  usecase "Xem & sửa hồ sơ cá nhân" as U3
  usecase "Tải ảnh đại diện (<= 5MB)" as U4
  usecase "Đổi mật khẩu" as U5
  usecase "Tìm kiếm / lọc tài khoản" as A1
  usecase "Tạo tài khoản mới" as A2
  usecase "Sửa thông tin / vai trò / trạng thái" as A3
  usecase "Reset mật khẩu & gửi email SMTP" as A4
  usecase "Xóa tài khoản (chưa ràng buộc FK)" as A5
}

U --> U1 : "xác thực"
U --> U2 : "thoát phiên"
U --> U3 : "cập nhật"
U --> U4 : "upload ảnh"
U --> U5 : "đổi MK"
A --> A1 : "tra cứu"
A --> A2 : "tạo mới"
A --> A3 : "chỉnh sửa"
A --> A4 : "reset MK"
A --> A5 : "xóa"
@enduml
```

### 2.3. Use Case đơn lẻ: Đợt đồ án & Đề tài

```plantuml
@startuml
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam linetype ortho
skinparam nodesep 30
skinparam ranksep 85
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}

actor "Người đào tạo" as TM
actor "Quản trị viên" as A
actor "Giảng viên" as L
actor "Trưởng nhóm" as TL
actor "Sinh viên" as S

rectangle "Đợt đồ án & Đề tài" {
  usecase "Xem đợt đồ án" as S1
  usecase "Tạo / sửa / mở / đóng đợt" as S2
  usecase "Xóa đợt chưa có dữ liệu" as S3
  usecase "Xem / tìm kiếm đề tài" as T1
  usecase "Tạo / sửa đề tài & phân công GV" as T2
  usecase "Lưu trữ đề tài nháp (deleted)" as T3
  usecase "Duyệt / từ chối gợi ý đề tài" as T4
  usecase "Gợi ý đề tài" as T5
  usecase "Tạo đề tài & tham gia ngay" as T6
  usecase "Đăng ký / hủy đăng ký đề tài" as T7
}

A ..> S1 : "chỉ đọc"
A ..> T1 : "chỉ đọc"
L ..> S1 : "chỉ đọc"
L ..> T1 : "chỉ đọc"
TM --> S1 : "xem"
TM --> S2 : "quản lý"
TM --> S3 : "xóa"
TM --> T1 : "xem"
TM --> T2 : "quản lý"
TM --> T3 : "lưu trữ"
TM --> T4 : "duyệt"
TL --> T1 : "xem"
TL --> T5 : "đề xuất"
TL --> T6 : "tạo & nhận"
TL --> T7 : "đăng ký"
S --> T1 : "xem"
@enduml
```

### 2.4. Use Case đơn lẻ: Nhóm & Phân công giảng viên

```plantuml
@startuml
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam linetype ortho
skinparam nodesep 30
skinparam ranksep 85
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}

actor "Người đào tạo" as TM
actor "Quản trị viên" as A
actor "Giảng viên" as L
actor "Trưởng nhóm" as TL
actor "Sinh viên" as S

rectangle "Nhóm & Phân công GV" {
  usecase "Xem danh sách & chi tiết nhóm" as G1
  usecase "Phân công GV ngẫu nhiên (<= 3 nhóm/GV)" as G2
  usecase "Tạo nhóm mới (tự nâng team_leader)" as G3
  usecase "Xin vào nhóm bằng mã nhóm" as G4
  usecase "Phản hồi lời mời / rời nhóm" as G5
  usecase "Thêm / mời thành viên (<= 2 ngày)" as G6
  usecase "Duyệt / từ chối yêu cầu tham gia" as G7
  usecase "Xóa thành viên / sửa / xóa nhóm" as G8
  usecase "Chuyển trưởng nhóm / kích hoạt nhóm (API)" as G9
}

A ..> G1 : "chỉ đọc"
L ..> G1 : "chỉ đọc"
TM --> G1 : "xem"
TM --> G2 : "phân công"
S --> G1 : "xem"
S --> G3 : "tạo nhóm"
S --> G4 : "gửi yêu cầu"
S --> G5 : "phản hồi"
TL --> G6 : "mời"
TL --> G7 : "duyệt"
TL --> G8 : "quản lý"
TL --> G9 : "chuyển quyền"
@enduml
```

### 2.5. Use Case đơn lẻ: Nhiệm vụ & Tiến độ

```plantuml
@startuml
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam linetype ortho
skinparam nodesep 30
skinparam ranksep 85
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}

actor "Quản trị viên" as A
actor "Người đào tạo" as TM
actor "Giảng viên\nđược phân công" as L
actor "Trưởng nhóm" as TL
actor "Sinh viên\nđược giao" as S

rectangle "Nhiệm vụ & Tiến độ" {
  usecase "Xem danh sách nhiệm vụ nhóm" as K1
  usecase "Xem thống kê tiến độ nhóm & thành viên" as K2
  usecase "Tạo / chỉnh sửa nhiệm vụ" as K3
  usecase "Cập nhật trạng thái (todo/in_progress/completed)" as K4
  usecase "Hủy nhiệm vụ (cancelled)" as K5
  usecase "Xóa nhiệm vụ" as K6
}

A ..> K1 : "chỉ đọc"
A ..> K2 : "chỉ đọc"
TM --> K1 : "xem"
TM --> K2 : "xem"
TM --> K6 : "xóa"
L --> K1 : "xem"
L --> K2 : "xem"
L --> K3 : "tạo / sửa"
TL --> K1 : "xem"
TL --> K2 : "xem"
TL --> K3 : "tạo / sửa"
TL --> K4 : "cập nhật"
TL --> K5 : "hủy"
S --> K1 : "xem"
S --> K2 : "xem"
S --> K4 : "cập nhật"
@enduml
```

### 2.6. Use Case đơn lẻ: Báo cáo, Bảo vệ, Thông báo & Chatbot

```plantuml
@startuml
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam linetype ortho
skinparam nodesep 30
skinparam ranksep 85
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}

actor "Người đào tạo" as TM
actor "Giảng viên" as L
actor "Sinh viên /\nTrưởng nhóm" as S
actor "Tất cả vai trò" as U

rectangle "Báo cáo, Bảo vệ, Thông báo & Chatbot" {
  usecase "Tạo đợt báo cáo" as R1
  usecase "Chỉnh sửa đợt báo cáo" as R2
  usecase "Nộp tệp (<= 100MB) / link & tải tệp" as R3
  usecase "Nhận xét, chấm điểm (1 điểm/GV/đợt) & sửa điểm" as R4
  usecase "Phản hồi hai chiều dưới nhận xét" as R5
  usecase "Xem điểm trung bình báo cáo" as R6
  usecase "Quản lý hội đồng & lịch bảo vệ (API)" as D1
  usecase "Chấm điểm bảo vệ & công bố điểm (API)" as D2
  usecase "Xem & đánh dấu đã đọc thông báo" as N1
  usecase "Hỏi đáp Chatbot Gemini AI & báo sai" as C1
  usecase "Quản lý FAQ (API)" as C2
}

L --> R1 : "tạo đợt"
L --> R3 : "tải tệp"
L --> R4 : "chấm điểm"
L --> R5 : "trả lời"
L --> R6 : "xem điểm"
L --> D2 : "chấm BV"
L --> C2 : "quản lý FAQ"
TM --> R2 : "chỉnh sửa"
TM --> R6 : "xem điểm"
TM --> D1 : "lập HĐ/lịch"
TM --> D2 : "công bố điểm"
S --> R3 : "nộp bài"
S --> R5 : "phản hồi"
S --> R6 : "xem điểm"
U --> N1 : "xem / đánh dấu"
U --> C1 : "hỏi đáp"
@enduml
```

## 3. Flowchart — Lưu đồ nghiệp vụ

### 3.1. Flowchart tổng quát vòng đời đồ án — *Đã tối ưu bố cục*

```plantuml
@startuml
title FLOWCHART TỔNG QUÁT VÒNG ĐỜI ĐỒ ÁN
skinparam shadowing false
skinparam roundcorner 12
skinparam nodesep 45
skinparam ranksep 50
skinparam activity {
  BackgroundColor #F0F9FF
  BorderColor #0284C7
  FontSize 13
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

start
partition "Giai đoạn 1: Khởi tạo & Chuẩn bị" #F8FAFC {
  :1. Admin đăng nhập /admin-login & tạo tài khoản;
  :2. Người đào tạo tạo & mở đợt đồ án;
  :3. Sinh viên tạo nhóm hoặc tham gia nhóm;
  :4. Người đào tạo phân công GV ngẫu nhiên (<= 3 nhóm/GV);
  :5. Trưởng nhóm đăng ký / gợi ý / tạo đề tài;
}

partition "Giai đoạn 2: Thực hiện & Báo cáo định kỳ" #F0FDF4 {
  repeat
    :6. Thực hiện nhiệm vụ & theo dõi tiến độ;
    :7. Giảng viên tạo đợt báo cáo;\nNhóm nộp bài & nhận điểm phản hồi;
  repeat while (Còn đợt báo cáo?) is (Có)
  ->Không;
}

partition "Giai đoạn 3: Bảo vệ & Tổng kết" #FAF5FF {
  :8. Tạo hội đồng, xếp lịch bảo vệ & chấm điểm;
  :9. Công bố final_grades (published);
  :10. Người đào tạo đóng đợt đồ án;
}
stop
@enduml
```

### 3.2. Flowchart đơn lẻ: Đăng nhập 3 cổng & xác thực

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 40
skinparam ranksep 50
skinparam activity {
  BackgroundColor #F0F9FF
  BorderColor #0284C7
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

start
:Người dùng gửi username & password;
if (Đủ thông tin?) then (Không)
  :Trả 400: Thiếu tài khoản/mật khẩu;
  stop
else (Có)
  :Tìm user active trong MySQL;
  if (password_verify đúng?) then (Không)
    :Trả 401: Sai tài khoản hoặc mật khẩu;
    stop
  else (Có)
    if (Role khớp cổng đăng nhập?) then (Không)
      :Hủy phiên & báo sai cổng;
      stop
    else (Có)
      :Regenerate session, tạo CSRF token, cập nhật last_login_at;
      :Chuyển vào /dashboard;
      stop
    endif
  endif
endif
@enduml
```

### 3.3. Flowchart đơn lẻ: Admin reset mật khẩu & gửi email SMTP

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 40
skinparam ranksep 50
skinparam activity {
  BackgroundColor #F0F9FF
  BorderColor #0284C7
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

start
:Admin bấm Reset mật khẩu;
if (Là ADMIN & CSRF hợp lệ?) then (Không)
  :Trả 403;
  stop
else (Có)
  if (Tìm thấy user theo id?) then (Không)
    :Trả 404;
    stop
  else (Có)
    :Sinh mật khẩu tạm 12 ký tự & hash;
    :Cập nhật password_hash trong MySQL;
    if (Đã cấu hình SMTP?) then (Có)
      :Gửi email qua SSL/TLS (AUTH LOGIN/PLAIN);
    else (Không)
      if (Windows local mặc định?) then (Có)
        :email_sent = false, báo chưa cấu hình SMTP;
      else (Không)
        :Fallback hàm mail() của PHP;
      endif
    endif
    :Trả 200 kèm temporary_password, email_sent, email_error;
    :Hiển thị mật khẩu tạm 1 lần trên giao diện;
    stop
  endif
endif
@enduml
```

### 3.4. Flowchart đơn lẻ: Đóng đợt đồ án (`semesters.php`)

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 40
skinparam ranksep 50
skinparam activity {
  BackgroundColor #F0F9FF
  BorderColor #0284C7
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

start
:Người đào tạo chọn đóng đợt;
if (Đợt đang open hoặc in_progress?) then (Không)
  :Trả 400: Không thể đóng;
  stop
else (Có)
  if (Còn đơn đăng ký đề tài pending?) then (Có)
    :Trả 400: Còn đăng ký chờ duyệt;
    stop
  else (Không)
    if (Còn nhóm forming/active chưa có final_grades published?) then (Có)
      :Trả 409 kèm danh sách nhóm & GV phụ trách;
      stop
    else (Không)
      :UPDATE project_rounds SET status = 'closed';
      :Đóng đợt thành công;
      stop
    endif
  endif
endif
@enduml
```

### 3.5. Flowchart đơn lẻ: Nộp báo cáo & kiểm tra tệp (`reports.php`)

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 40
skinparam ranksep 50
skinparam activity {
  BackgroundColor #F0F9FF
  BorderColor #0284C7
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

start
:Sinh viên chọn tệp & bấm nộp;
if (Là thành viên active của nhóm?) then (Không)
  :Trả 403;
  stop
else (Có)
  if (Đợt báo cáo open & chưa quá hạn?) then (Không)
    :Trả 409: Đã đóng hoặc quá hạn;
    stop
  else (Có)
    if (Đuôi PDF/DOC/DOCX/ZIP, MIME khớp & <= 100MB?) then (Không)
      :Trả 400/413;
      stop
    else (Có)
      if (attachment_link hợp lệ (nếu có)?) then (Không)
        :Trả 400: URL không hợp lệ;
        stop
      else (Có)
        :BEGIN: khóa reports, tính version_no mới,\nmove_uploaded_file, INSERT report_versions, COMMIT;
        :Trả 201 & cập nhật giao diện;
        stop
      endif
    endif
  endif
endif
@enduml
```

### 3.6. Flowchart đơn lẻ: Chatbot hỏi đáp Gemini AI (`chatbot.php`)

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 40
skinparam ranksep 50
skinparam activity {
  BackgroundColor #F0F9FF
  BorderColor #0284C7
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

start
:Người dùng gửi câu hỏi;
if (Chuỗi 1..2000 ký tự?) then (Không)
  :Trả 400;
  stop
else (Có)
  if (< 20 câu hỏi trong 10 phút?) then (Không)
    :Trả 429: Quá giới hạn;
    stop
  else (Có)
    :Lấy tối đa 10 tin nhắn gần nhất (nếu có session_id);
    :Lấy FAQ published theo visibility + ngữ cảnh DB theo quyền;
    :Gọi Google Gemini API qua cURL;
    if (API trả kết quả?) then (Không)
      :Trả 503/502;
      stop
    else (Có)
      :BEGIN: tạo session nếu mới,\nINSERT 2 chat_messages, COMMIT;
      :Trả 201 với userMessage & assistantMessage;
      stop
    endif
  endif
endif
@enduml
```

## 4. Activity — Biểu đồ hoạt động

### 4.1. Activity tổng quát liên vai trò (Swimlanes) — *Đã tối ưu bố cục*

```plantuml
@startuml
title ACTIVITY TỔNG QUÁT LIÊN VAI TRÒ (SWIMLANES)
skinparam shadowing false
skinparam roundcorner 10
skinparam swimlaneWidth same
skinparam nodesep 35
skinparam ranksep 45
skinparam activity {
  BackgroundColor #FFFFFF
  BorderColor #475569
  FontSize 12
}

|#EFF6FF|Quản trị viên|
start
:Tạo tài khoản\nĐào tạo / GV / SV;

|#F0FDF4|Người đào tạo|
:Tạo & mở đợt đồ án;

fork
  :Tạo đề tài / duyệt gợi ý đề tài;
fork again
  |#FFFBEB|Sinh viên / Trưởng nhóm|
  :Tạo hoặc tham gia nhóm;
  |#F0FDF4|Người đào tạo|
  :Phân công GV ngẫu nhiên;
  |#FAF5FF|Giảng viên|
  :Giao & sửa nhiệm vụ;
end fork

|#FFFBEB|Sinh viên / Trưởng nhóm|
:Đăng ký / tạo đề tài;

|#FAF5FF|Giảng viên|
:Tạo đợt báo cáo;

|#FFFBEB|Sinh viên / Trưởng nhóm|
:Làm nhiệm vụ & nộp báo cáo;

|#FAF5FF|Giảng viên|
:Nhận xét, chấm điểm & trả lời;

|#FFFBEB|Sinh viên / Trưởng nhóm|
:Phản hồi nhận xét & xem điểm;

|#F0FDF4|Người đào tạo|
:Quản lý hội đồng & lịch bảo vệ;

|#FAF5FF|Giảng viên|
:Chấm điểm hội đồng bảo vệ;

|#F0FDF4|Người đào tạo|
:Công bố điểm & đóng đợt đồ án;

|#EFF6FF|Quản trị viên|
:Theo dõi dữ liệu chỉ đọc;
stop
@enduml
```

### 4.2. Activity đơn lẻ: Đề tài (Gợi ý / Tạo & Tham gia / Đăng ký)

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam swimlaneWidth same
skinparam nodesep 35
skinparam ranksep 45

|#FFFBEB|Trưởng nhóm|
start
switch (Chọn hình thức?)
case (Đăng ký đề tài có sẵn)
  :Chọn đề tài open còn chỉ tiêu;
  |#F8FAFC|Hệ thống (topics.php)|
  :Kiểm tra nhóm, đợt mở & chưa có đề tài;
  :Tạo topic_registrations = approved;
case (Tạo và tham gia ngay)
  |#FFFBEB|Trưởng nhóm|
  :Nhập mã, tên, mô tả đề tài;
  |#F8FAFC|Hệ thống (topics.php)|
  :Kiểm tra nhóm, đợt mở & chưa có đề tài;
  :Tạo project_topics (open) + registration (approved);
case (Gửi gợi ý)
  |#FFFBEB|Trưởng nhóm|
  :Nhập đề xuất đề tài;
  |#F8FAFC|Hệ thống (topics.php)|
  :Tạo topic_suggestions = pending;
  |#F0FDF4|Người đào tạo|
  if (Duyệt gợi ý?) then (Đồng ý)
    |#F8FAFC|Hệ thống (topics.php)|
    :Tạo project_topics (open) & cập nhật suggestion;
  else (Từ chối)
    |#F0FDF4|Người đào tạo|
    :Từ chối (rejected);
  endif
endswitch
stop
@enduml
```

### 4.3. Activity đơn lẻ: Phân công giảng viên ngẫu nhiên

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 35
skinparam ranksep 45
skinparam activity {
  BackgroundColor #F0FDF4
  BorderColor #16A34A
}

start
:Người đào tạo bấm Phân công ngẫu nhiên;
:BEGIN & khóa users (lecturer active) và student_groups (!= dissolved);
if (Số nhóm <= số GV * 3?) then (Không)
  :ROLLBACK & trả 409;
  stop
else (Có)
  :Xóa phân công cũ trong group_lecturers;
  :Xáo trộn danh sách GV và danh sách nhóm;
  :Gán xoay vòng, đảm bảo mỗi GV tối đa 3 nhóm;
  :Tạo thông báo kèm tên nhóm & đề tài cho từng GV;
  :COMMIT & trả danh sách phân công mới;
  stop
endif
@enduml
```

### 4.4. Activity đơn lẻ: Nhiệm vụ & Tiến độ

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam swimlaneWidth same
skinparam nodesep 35
skinparam ranksep 45

|#EFF6FF|Trưởng nhóm / GV được phân công|
start
:Tạo hoặc chỉnh sửa nhiệm vụ;
:Giao cho thành viên active;
fork
  |#FFFBEB|Sinh viên được giao|
  :Nhận thông báo nhiệm vụ;
  :Cập nhật: todo -> in_progress -> completed;
fork again
  |#FEF2F2|Hủy / Xóa|
  :Trưởng nhóm hủy (cancelled);
  :Người đào tạo xóa nhiệm vụ;
end fork
stop
@enduml
```

### 4.5. Activity đơn lẻ: Hội đồng, Lịch bảo vệ & Công bố điểm

```plantuml
@startuml
skinparam shadowing false
skinparam roundcorner 10
skinparam swimlaneWidth same
skinparam nodesep 35
skinparam ranksep 45

|#F0FDF4|Người đào tạo|
start
:Tạo hội đồng (1 chair, <= 1 secretary);
:Xếp lịch bảo vệ (không trùng giờ/nhóm);

|#FAF5FF|Giảng viên hội đồng|
:Chấm điểm defense_scores cho từng SV;

|#EFF6FF|Người đào tạo / Chủ tịch HĐ|
:Xem grade_summary (40% báo cáo + 60% bảo vệ);
:Lưu final_grades (draft/published);
:publish_grades cho cả nhóm;
stop
@enduml
```

## 5. Sequence — Biểu đồ tuần tự

### 5.1. Sequence tổng quát cho mọi request ghi (Session + CSRF) — *Đã tối ưu bố cục*

```plantuml
@startuml
title SEQUENCE TỔNG QUÁT CHO MỌI REQUEST GHI (SESSION + CSRF)
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Người dùng" as User
box "Frontend (React)" #EFF6FF
  participant "React SPA" as UI
  participant "Axios client.js" as Client
end box
box "Backend (PHP API)" #F0FDF4
  participant "groups.php\n(?action=csrf)" as GroupAPI
  participant "Endpoint PHP\n(*.php)" as API
end box
database "MySQL\n(eduprojecthub)" as DB #FEF3C7

User -> UI : Thao tác lưu / sửa / xóa
UI -> Client : Gọi API (POST / PATCH / DELETE)
Client -> GroupAPI : GET ?action=csrf (kèm cookie phiên)
GroupAPI --> Client : { csrf_token }
Client -> API : Request + Cookie + X-CSRF-Token
activate API
API -> DB : apiRequireActor() kiểm tra users active
API -> API : Kiểm tra CSRF, role & quyền bản ghi
API -> DB : Thực thi transaction SQL (FOR UPDATE / COMMIT)
DB --> API : Kết quả truy vấn
API --> Client : JSON { data } hoặc { error }
deactivate API
Client --> UI : Cập nhật trạng thái giao diện
@enduml
```

### 5.2. Sequence đơn lẻ: Đăng nhập & cập nhật hồ sơ / avatar (`auth.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Người dùng" as User
participant "LoginPage / ProfilePage" as UI
participant "auth.php" as Auth
database "MySQL" as DB
participant "storage/avatars" as FS

User -> UI : Nhập username, password
UI -> Auth : POST ?action=login
Auth -> DB : SELECT user WHERE username=? AND status='active'
Auth -> Auth : password_verify() + session_regenerate_id(true)
Auth -> DB : UPDATE users SET last_login_at = NOW()
Auth --> UI : 200 { data: { user } } + Set-Cookie

User -> UI : Sửa hồ sơ & chọn ảnh avatar
UI -> Auth : POST ?action=profile_update (multipart + CSRF)
Auth -> Auth : Kiểm tra finfo MIME, getimagesize, <= 5MB
Auth -> FS : Lưu tệp ảnh ngẫu nhiên (48 hex)
Auth -> DB : UPDATE users SET full_name, email, phone, department, avatar_url
Auth --> UI : 200 { data: updatedProfile }
@enduml
```

### 5.3. Sequence đơn lẻ: Quản lý tài khoản & Reset mật khẩu SMTP (`users.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Quản trị viên" as Admin
participant "UsersPage" as UI
participant "users.php" as API
participant "mail_service.php" as Mail
database "MySQL" as DB
participant "SMTP Server" as SMTP

Admin -> UI : Nhấn Reset mật khẩu cho tài khoản
UI -> API : POST ?action=reset_password { id }
API -> DB : BEGIN & SELECT user FOR UPDATE
API -> API : generateTemporaryPassword() + password_hash()
API -> DB : UPDATE users SET password_hash = ? & COMMIT
API -> Mail : mailSend(email, subject, body)
Mail -> SMTP : TCP/SSL + EHLO + STARTTLS + AUTH + DATA
SMTP --> Mail : 250 OK (hoặc lỗi kết nối)
Mail --> API : { sent, error }
API --> UI : 200 { temporary_password, email_sent, email_error }
UI --> Admin : Hiển thị mật khẩu tạm (1 lần) & trạng thái email
@enduml
```

### 5.4. Sequence đơn lẻ: Quản lý đợt đồ án (`semesters.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Người đào tạo" as TM
participant "SemestersPage" as UI
participant "semesters.php" as API
database "MySQL" as DB

TM -> UI : Chọn đóng đợt đồ án
UI -> API : PATCH ?action=update { id, ..., status: 'closed' }
API -> DB : autoCloseExpiredSemesters()
API -> DB : Kiểm tra đơn topic_registrations pending = 0
API -> DB : Kiểm tra mọi nhóm forming/active có final_grades published
alt Còn nhóm chưa có điểm
  API --> UI : 409 { error: danh sách nhóm & GV phụ trách }
else Đủ điều kiện
  API -> DB : UPDATE project_rounds SET status = 'closed'
  API --> UI : 200 { data: updatedRound }
end
@enduml
```

### 5.5. Sequence đơn lẻ: Quản lý & đăng ký đề tài (`topics.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Trưởng nhóm" as TL
actor "Người đào tạo" as TM
participant "TopicsPage" as UI
participant "topics.php" as API
database "MySQL" as DB

TL -> UI : Gửi gợi ý đề tài
UI -> API : POST ?action=create { intent: 'suggest', group_id, ... }
API -> DB : INSERT INTO topic_suggestions (status='pending')
API --> UI : 201 { id, status: 'pending' }

TM -> UI : Duyệt và công khai gợi ý
UI -> API : PATCH ?action=review_suggestion { id, status: 'accepted' }
API -> DB : BEGIN: kiểm tra đợt mở, INSERT project_topics (open), UPDATE topic_suggestions, COMMIT
API --> UI : 200 { id, status: 'accepted', topic_id }

TL -> UI : Tham gia đề tài
UI -> API : POST ?action=register { topic_id, group_id }
API -> DB : BEGIN: kiểm tra chỉ tiêu & đợt, INSERT topic_registrations (approved), COMMIT
API --> UI : 201 { id, status: 'approved' }
@enduml
```

### 5.6. Sequence đơn lẻ: Tạo nhóm & phân công giảng viên (`groups.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Sinh viên" as Stu
actor "Người đào tạo" as TM
participant "TeamsPage" as UI
participant "groups.php" as API
database "MySQL" as DB

Stu -> UI : Nhập thông tin tạo nhóm
UI -> API : POST ?action=create { group_code, group_name, project_round_id }
API -> DB : BEGIN: nâng role='team_leader', INSERT student_groups
note right of DB : Trigger tự thêm trưởng nhóm vào group_members
API -> DB : COMMIT
API --> UI : 201 { data: { id } }

TM -> UI : Nhấn Phân công ngẫu nhiên
UI -> API : POST ?action=assign_lecturers_random {}
API -> DB : BEGIN: khóa GV & nhóm, DELETE/INSERT group_lecturers (<= 3/GV)
API -> DB : INSERT notifications cho từng giảng viên
API -> DB : COMMIT
API --> UI : 200 { data: assignments }
@enduml
```

### 5.7. Sequence đơn lẻ: Nhiệm vụ & tiến độ (`tasks.php`, `progress.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Trưởng nhóm / GV" as TL
actor "Sinh viên được giao" as Stu
participant "TasksPage / ProgressPage" as UI
participant "tasks.php" as TaskAPI
participant "progress.php" as ProgAPI
database "MySQL" as DB

TL -> UI : Tạo nhiệm vụ & giao cho thành viên
UI -> TaskAPI : POST ?action=create
TaskAPI -> DB : INSERT tasks + INSERT notifications cho nhóm
note right of DB : Trigger trg_tasks_notify_insert bổ sung thông báo người được giao
TaskAPI --> UI : 201 { data: { id } }

Stu -> UI : Đổi trạng thái sang completed
UI -> TaskAPI : PATCH ?action=status { id, status: 'completed' }
TaskAPI -> DB : UPDATE tasks SET status='completed', completed_at=NOW()
TaskAPI --> UI : 200

Stu -> UI : Mở trang Tiến độ
UI -> ProgAPI : GET ?action=group&group_id=...
ProgAPI -> DB : Tổng hợp trạng thái, quá hạn & phân bổ theo thành viên
ProgAPI --> UI : 200 { group, progress, members }
@enduml
```

### 5.8. Sequence đơn lẻ: Nộp báo cáo, chấm điểm & phản hồi (`reports.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Sinh viên" as Stu
actor "Giảng viên" as GV
participant "ReportsPage" as UI
participant "reports.php" as API
database "MySQL" as DB
participant "storage/reports" as FS

Stu -> UI : Chọn tệp PDF/DOC/DOCX/ZIP & gửi
UI -> API : POST ?action=submit (multipart + CSRF)
API -> API : Xác thực MIME, phần mở rộng, <= 100MB, hạn nộp
API -> FS : Lưu tệp tên ngẫu nhiên (48 hex)
API -> DB : INSERT report_versions (version_no mới)
API --> UI : 201 { id, report_id, version_no }

GV -> UI : Nhập nhận xét & điểm (0-10)
UI -> API : POST ?action=feedback { report_version_id, content, score }
API -> DB : Kiểm tra GV chưa chấm đợt này, INSERT report_feedback
note right of DB : Trigger gửi thông báo điểm cho mọi thành viên active
API --> UI : 201 { id }

Stu -> UI : Trả lời nhận xét
UI -> API : POST ?action=reply_feedback { feedback_id, content }
API -> DB : INSERT report_feedback_replies (student_user_id)
note right of DB : Trigger gửi thông báo cho GV kèm tên nhóm
API --> UI : 201 { id, feedback_id }
@enduml
```

### 5.9. Sequence đơn lẻ: Hội đồng, lịch bảo vệ & điểm tổng kết (`defense.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Người đào tạo" as TM
actor "Giảng viên HĐ" as GV
participant "defense.php" as API
database "MySQL" as DB

TM -> API : POST ?action=create_council (1 chair, <= 1 secretary)
API -> DB : INSERT defense_councils & defense_council_members
API --> TM : 201 { id }

TM -> API : POST ?action=create_schedule
API -> DB : Kiểm tra trùng lịch & INSERT defense_schedules
note right of DB : Trigger thông báo lịch bảo vệ cho thành viên nhóm
API --> TM : 201 { id }

GV -> API : POST ?action=score { schedule_id, student_user_id, score }
API -> DB : Kiểm tra final_grades chưa published, UPSERT defense_scores
API --> GV : 200

TM -> API : POST ?action=publish_grades { group_id }
API -> DB : Kiểm tra đủ SV có điểm, UPDATE final_grades SET status='published'
API --> TM : 200 { published }
@enduml
```

### 5.10. Sequence đơn lẻ: Thông báo (`notifications.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Người dùng" as User
participant "MainLayout / NotificationsPage" as Layout
participant "notifications.php" as API
database "MySQL" as DB

Layout -> API : GET ?action=notifications&limit=100 (mỗi 30s / focus)
API -> DB : SELECT notifications lọc quyền task/report
API --> Layout : 200 { data: notifications }
Layout -> Layout : Hiển thị chấm đỏ nếu có is_read = 0

User -> Layout : Nhấn Đánh dấu tất cả đã đọc
Layout -> API : PATCH ?action=read_all {}
API -> DB : UPDATE notifications SET is_read = 1 WHERE user_id = ?
API --> Layout : 200 { updated }
@enduml
```

### 5.11. Sequence đơn lẻ: Chatbot hỏi đáp Gemini AI (`chatbot.php`)

```plantuml
@startuml
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center

actor "Người dùng" as User
participant "ChatbotWidget" as Widget
participant "chatbot.php" as API
participant "chatbot_context.php" as Ctx
participant "gemini_service.php" as Gem
database "MySQL" as DB
participant "Google Gemini API" as AI

User -> Widget : Nhập câu hỏi & gửi
Widget -> API : POST ?action=send { session_id, content }
API -> DB : Kiểm tra rate limit (20 câu / 10 phút) & lịch sử 10 tin
API -> DB : SELECT FAQ published theo visibility của role
API -> Ctx : chatbotBuildUserContext(pdo, actor)
Ctx -> DB : Đọc nhóm, đề tài, nhiệm vụ, báo cáo trong phạm vi quyền
API -> Gem : geminiGenerate(systemPrompt, history)
Gem -> AI : HTTPS POST qua cURL
AI --> Gem : Văn bản trả lời
API -> DB : BEGIN: lưu chat_sessions & 2 chat_messages, COMMIT
API --> Widget : 201 { sessionId, userMessage, assistantMessage }

opt Người dùng báo câu trả lời sai
  User -> Widget : Nhấn Báo sai
  Widget -> API : POST ?action=answer_feedback { message_id }
  API -> DB : UPDATE chat_messages SET answer_feedback='incorrect'
  API --> Widget : 200
end
@enduml
```