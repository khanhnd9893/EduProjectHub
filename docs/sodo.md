# Bộ Sơ Đồ Hệ Thống EduProjectHub (PlantUML)

Tài liệu này tổng hợp đầy đủ **36 sơ đồ** (**ERD**, **Use Case**, **Flowchart**, **Activity** và **Sequence**) theo cú pháp **PlantUML** (`@startuml ... @enduml`). Các **sơ đồ tổng quát** (`1.1`, `2.1`, `3.1`, `4.1`, `5.1`) đã được **tối ưu bố cục** (gom nhóm màu sắc rõ ràng, phân tầng đều đặn, căn chỉnh `nodesep`/`ranksep`, giảm rối dây nối) để dễ dàng quan sát và chèn vào báo cáo.

> Ảnh PNG của từng sơ đồ nằm trong `docs/images/sodo/`. Khi sửa mã PlantUML, nhớ xuất lại ảnh tương ứng.
>
> **Mẹo xem trong VS Code:** Cài extension **PlantUML**, cấu hình `plantuml.render = PlantUMLServer` và `plantuml.server = https://www.plantuml.com/plantuml`, sau đó đặt con trỏ vào bên trong từng khối `@startuml ... @enduml` và nhấn **`Alt + D`**.

## Mục lục

1. [ERD — Sơ đồ thực thể liên kết](#1-erd--sơ-đồ-thực-thể-liên-kết) (7 sơ đồ)

2. [Use Case — Biểu đồ ca sử dụng](#2-use-case--biểu-đồ-ca-sử-dụng) (6 sơ đồ)

3. [Flowchart — Lưu đồ nghiệp vụ](#3-flowchart--lưu-đồ-nghiệp-vụ) (6 sơ đồ)

4. [Activity — Biểu đồ hoạt động](#4-activity--biểu-đồ-hoạt-động) (5 sơ đồ)

5. [Sequence — Biểu đồ tuần tự](#5-sequence--biểu-đồ-tuần-tự) (12 sơ đồ)

## 1. ERD — Sơ đồ thực thể liên kết

### 1.1. ERD tổng quát (24 bảng trong `eduprojecthub`) — *Đã tối ưu bố cục*

![Sơ đồ 1.1. ERD tổng quát (24 bảng trong eduprojecthub)](images/sodo/so-do-1.1.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
set separator none
skinparam legendBackgroundColor #F8FAFC
skinparam legendBorderColor #CBD5E1
title ERD TỔNG QUÁT HỆ THỐNG EDUPROJECTHUB (24 BẢNG)
top to bottom direction
hide circle
hide members
skinparam linetype ortho
skinparam nodesep 35
skinparam ranksep 55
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

' Chuỗi nghiệp vụ chính
project_rounds ||--o{ student_groups
project_rounds ||--o{ project_topics
project_rounds ||--o{ topic_suggestions
project_rounds ||--o{ defense_councils

student_groups ||--o{ group_members
student_groups ||--o{ group_invitations
student_groups ||--o{ group_requests
student_groups ||--o{ group_lecturers
student_groups ||--o{ topic_registrations
student_groups ||--o{ topic_suggestions
student_groups ||--o{ tasks
student_groups ||--o{ reports
student_groups ||--o{ defense_schedules
student_groups ||--o{ final_grades

project_topics ||--o{ topic_registrations
project_topics |o--o{ topic_suggestions
reports ||--o{ report_versions
report_versions ||--o{ report_feedback
report_feedback ||--o{ report_feedback_replies
defense_councils ||--o{ defense_council_members
defense_councils ||--o{ defense_schedules
defense_schedules ||--o{ defense_scores
chat_sessions ||--o{ chat_messages

' Quan hệ chính của users
users ||--o{ student_groups
users ||--o{ group_members
users ||--o{ group_lecturers
users ||--o{ notifications
users ||--o{ chat_sessions
users |o--o{ chatbot_faqs

' Xếp cụm 5, 6 xuống hàng dưới cho gọn
topic_registrations -[hidden]down- defense_councils
topic_suggestions -[hidden]down- final_grades
notifications -[hidden]down- chat_sessions

legend bottom left
  **Quan hệ của users được lược bớt cho dễ nhìn** (xem đủ ở 1.2 - 1.7). users còn nối 1-n tới:
  group_invitations, group_requests, project_topics, topic_registrations, topic_suggestions, tasks, reports, report_versions,
  report_feedback, report_feedback_replies, defense_council_members, defense_scores, final_grades
end legend
@enduml
```

</details>

### 1.2. ERD đơn lẻ: Tài khoản, Đợt đồ án & Nhóm

![Sơ đồ 1.2. ERD đơn lẻ: Tài khoản, Đợt đồ án & Nhóm](images/sodo/so-do-1.2.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ERD: TÀI KHOẢN, ĐỢT ĐỒ ÁN & NHÓM
left to right direction
hide circle
skinparam nodesep 45
skinparam ranksep 110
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

</details>

### 1.3. ERD đơn lẻ: Đề tài, Gợi ý & Đăng ký đề tài

![Sơ đồ 1.3. ERD đơn lẻ: Đề tài, Gợi ý & Đăng ký đề tài](images/sodo/so-do-1.3.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ERD: ĐỀ TÀI, GỢI Ý & ĐĂNG KÝ ĐỀ TÀI
left to right direction
hide circle
skinparam nodesep 45
skinparam ranksep 110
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

</details>

### 1.4. ERD đơn lẻ: Nhiệm vụ & Thông báo

![Sơ đồ 1.4. ERD đơn lẻ: Nhiệm vụ & Thông báo](images/sodo/so-do-1.4.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ERD: NHIỆM VỤ & THÔNG BÁO
left to right direction
hide circle
skinparam nodesep 45
skinparam ranksep 110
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

</details>

### 1.5. ERD đơn lẻ: Báo cáo, Nhận xét & Phản hồi

![Sơ đồ 1.5. ERD đơn lẻ: Báo cáo, Nhận xét & Phản hồi](images/sodo/so-do-1.5.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ERD: BÁO CÁO, NHẬN XÉT & PHẢN HỒI
left to right direction
hide circle
skinparam nodesep 45
skinparam ranksep 110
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

</details>

### 1.6. ERD đơn lẻ: Hội đồng, Lịch bảo vệ & Điểm tổng kết

![Sơ đồ 1.6. ERD đơn lẻ: Hội đồng, Lịch bảo vệ & Điểm tổng kết](images/sodo/so-do-1.6.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ERD: HỘI ĐỒNG, LỊCH BẢO VỆ & ĐIỂM TỔNG KẾT
left to right direction
hide circle
skinparam nodesep 45
skinparam ranksep 110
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

</details>

### 1.7. ERD đơn lẻ: Chatbot FAQ & Lịch sử hội thoại

![Sơ đồ 1.7. ERD đơn lẻ: Chatbot FAQ & Lịch sử hội thoại](images/sodo/so-do-1.7.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ERD: CHATBOT FAQ & LỊCH SỬ HỘI THOẠI
left to right direction
hide circle
skinparam nodesep 45
skinparam ranksep 110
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

</details>

## 2. Use Case — Biểu đồ ca sử dụng

### 2.1. Use Case tổng quát toàn hệ thống — *Đã tối ưu bố cục*

![Sơ đồ 2.1. Use Case tổng quát toàn hệ thống](images/sodo/so-do-2.1.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title USE CASE TỔNG QUÁT HỆ THỐNG EDUPROJECTHUB
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam packageStyle rectangle
skinparam nodesep 22
skinparam ranksep 90
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
  FontSize 12
}
skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #64748B
  FontStyle bold
}
skinparam ArrowColor #475569
skinparam legendBackgroundColor #F8FAFC
skinparam legendBorderColor #CBD5E1

actor "Người dùng\n(cả 5 vai trò)" as User #F1F5F9
actor "Quản trị viên\n(admin)" as Admin #DBEAFE
actor "Người đào tạo\n(training_manager)" as TM #DCFCE7

rectangle "Hệ thống EduProjectHub" {
  package "Dùng chung" #F8FAFC {
    usecase "Đăng nhập 3 cổng / Hồ sơ / Đổi mật khẩu" as UC_Auth
    usecase "Xem thông báo" as UC_Noti
    usecase "Hỏi đáp Chatbot FAQ & Gemini AI" as UC_Chat
  }
  package "Quản trị & Tổ chức" #F0FDF4 {
    usecase "Quản lý tài khoản & reset mật khẩu" as UC_Users
    usecase "Tra cứu dữ liệu toàn hệ thống (chỉ đọc)" as UC_Read
    usecase "Quản lý đợt đồ án" as UC_Sem
    usecase "Phân công giảng viên cho nhóm" as UC_Assign
    usecase "Quản lý đề tài & duyệt gợi ý" as UC_TopicM
  }
  package "Nghiệp vụ đồ án" #EFF6FF {
    usecase "Hội đồng, lịch bảo vệ & điểm tổng kết\n(mới có API)" as UC_Def
    usecase "Tạo đợt báo cáo, nhận xét & chấm điểm" as UC_Grade
    usecase "Giao & sửa nhiệm vụ" as UC_TaskM
    usecase "Quản lý nhóm, mời & duyệt thành viên" as UC_GroupM
    usecase "Đăng ký / gợi ý / tạo đề tài cho nhóm" as UC_TopicR
    usecase "Tạo nhóm / xin vào nhóm / nhận lời mời" as UC_Join
    usecase "Cập nhật nhiệm vụ & xem tiến độ" as UC_Task
    usecase "Nộp báo cáo, phản hồi & xem điểm" as UC_Report
  }
}

actor "Giảng viên\n(lecturer)" as Lec #F3E8FF
actor "Trưởng nhóm\n(team_leader)" as Leader #FEF3C7
actor "Sinh viên\n(student)" as Stu #FFEDD5

User -- UC_Auth
User -- UC_Noti
User -- UC_Chat

Admin -- UC_Users
Admin -- UC_Read

TM -- UC_Sem
TM -- UC_Assign
TM -- UC_TopicM
TM -- UC_Def

UC_Def -- Lec
UC_Grade -- Lec
UC_TaskM -- Lec

UC_TaskM -- Leader
UC_GroupM -- Leader
UC_TopicR -- Leader

UC_Join -- Stu
UC_Task -- Stu
UC_Report -- Stu

Leader -|> Stu

legend bottom left
  Cả 5 vai trò đều kế thừa **Người dùng** (không vẽ mũi tên cho đỡ rối).
  **Trưởng nhóm** kế thừa mọi chức năng của **Sinh viên**.
end legend
@enduml
```

</details>

### 2.2. Use Case đơn lẻ: Xác thực, Hồ sơ & Quản lý tài khoản

![Sơ đồ 2.2. Use Case đơn lẻ: Xác thực, Hồ sơ & Quản lý tài khoản](images/sodo/so-do-2.2.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title USE CASE: XÁC THỰC, HỒ SƠ & QUẢN LÝ TÀI KHOẢN
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam packageStyle rectangle
skinparam nodesep 22
skinparam ranksep 90
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
  FontSize 12
}
skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #64748B
  FontStyle bold
}
skinparam ArrowColor #475569
skinparam legendBackgroundColor #F8FAFC
skinparam legendBorderColor #CBD5E1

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

U -- U1
U -- U2
U -- U3
U -- U4
U -- U5
A -|> U
A -- A1
A -- A2
A -- A3
A -- A4
A -- A5

legend bottom left
  Quản trị viên cũng là Người dùng nên có đủ các chức năng dùng chung.
end legend
@enduml
```

</details>

### 2.3. Use Case đơn lẻ: Đợt đồ án & Đề tài

![Sơ đồ 2.3. Use Case đơn lẻ: Đợt đồ án & Đề tài](images/sodo/so-do-2.3.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title USE CASE: ĐỢT ĐỒ ÁN & ĐỀ TÀI
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam packageStyle rectangle
skinparam nodesep 22
skinparam ranksep 90
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
  FontSize 12
}
skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #64748B
  FontStyle bold
}
skinparam ArrowColor #475569
skinparam legendBackgroundColor #F8FAFC
skinparam legendBorderColor #CBD5E1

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

A -- S1
A -- T1
L -- S1
L -- T1
TM -- S1
TM -- S2
TM -- S3
TM -- T1
TM -- T2
TM -- T3
TM -- T4
TL -|> S
TL -- T5
TL -- T6
TL -- T7
S -- T1

legend bottom left
  Trưởng nhóm kế thừa Sinh viên.
  Quản trị viên và Giảng viên chỉ xem, không sửa.
end legend
@enduml
```

</details>

### 2.4. Use Case đơn lẻ: Nhóm & Phân công giảng viên

![Sơ đồ 2.4. Use Case đơn lẻ: Nhóm & Phân công giảng viên](images/sodo/so-do-2.4.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title USE CASE: NHÓM & PHÂN CÔNG GIẢNG VIÊN
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam packageStyle rectangle
skinparam nodesep 22
skinparam ranksep 90
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
  FontSize 12
}
skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #64748B
  FontStyle bold
}
skinparam ArrowColor #475569
skinparam legendBackgroundColor #F8FAFC
skinparam legendBorderColor #CBD5E1

actor "Người đào tạo" as TM
actor "Quản trị viên" as A
actor "Giảng viên" as L
actor "Trưởng nhóm" as TL
actor "Sinh viên" as S

rectangle "Nhóm & Phân công GV" {
  usecase "Xem danh sách & chi tiết nhóm" as G1
  usecase "Phân công GV ngẫu nhiên cho nhóm chưa có GV\n(<= 3 nhóm/GV)" as G2
  usecase "Tạo nhóm mới (tự nâng team_leader)" as G3
  usecase "Xin vào nhóm bằng mã nhóm" as G4
  usecase "Phản hồi lời mời / rời nhóm" as G5
  usecase "Thêm / mời thành viên (<= 2 ngày)" as G6
  usecase "Duyệt / từ chối yêu cầu tham gia" as G7
  usecase "Xóa thành viên / sửa / xóa nhóm" as G8
  usecase "Chuyển trưởng nhóm / kích hoạt nhóm (API)" as G9
}

A -- G1
L -- G1
TM -- G1
TM -- G2
S -- G1
S -- G3
S -- G4
S -- G5
TL -|> S
TL -- G6
TL -- G7
TL -- G8
TL -- G9

legend bottom left
  Trưởng nhóm kế thừa Sinh viên, nhưng phải chuyển quyền trưởng nhóm trước khi rời nhóm.
  Quản trị viên và Giảng viên chỉ xem, không sửa.
end legend
@enduml
```

</details>

### 2.5. Use Case đơn lẻ: Nhiệm vụ & Tiến độ

![Sơ đồ 2.5. Use Case đơn lẻ: Nhiệm vụ & Tiến độ](images/sodo/so-do-2.5.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title USE CASE: NHIỆM VỤ & TIẾN ĐỘ
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam packageStyle rectangle
skinparam nodesep 22
skinparam ranksep 90
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
  FontSize 12
}
skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #64748B
  FontStyle bold
}
skinparam ArrowColor #475569
skinparam legendBackgroundColor #F8FAFC
skinparam legendBorderColor #CBD5E1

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

A -- K1
A -- K2
TM -- K1
TM -- K2
TM -- K6
L -- K1
L -- K2
L -- K3
TL -|> S
TL -- K3
TL -- K5
S -- K1
S -- K2
S -- K4

legend bottom left
  Trưởng nhóm kế thừa Sinh viên và cập nhật được trạng thái mọi nhiệm vụ của nhóm.
  Quản trị viên chỉ xem, không sửa.
end legend
@enduml
```

</details>

### 2.6. Use Case đơn lẻ: Báo cáo, Bảo vệ, Thông báo & Chatbot

![Sơ đồ 2.6. Use Case đơn lẻ: Báo cáo, Bảo vệ, Thông báo & Chatbot](images/sodo/so-do-2.6.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title USE CASE: BÁO CÁO, BẢO VỆ, THÔNG BÁO & CHATBOT
left to right direction
skinparam shadowing false
skinparam actorStyle awesome
skinparam packageStyle rectangle
skinparam nodesep 22
skinparam ranksep 90
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam usecase {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
  FontSize 12
}
skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #64748B
  FontStyle bold
}
skinparam ArrowColor #475569
skinparam legendBackgroundColor #F8FAFC
skinparam legendBorderColor #CBD5E1

actor "Người đào tạo" as TM
actor "Giảng viên" as L
actor "Sinh viên /\nTrưởng nhóm" as S
actor "Tất cả vai trò" as U

rectangle "Báo cáo, Bảo vệ, Thông báo & Chatbot" {
  usecase "Tạo đợt báo cáo" as R1
  usecase "Chỉnh sửa đợt báo cáo" as R2
  usecase "Nộp tệp (<= 100MB) / link" as R3
  usecase "Tải tệp đã nộp" as R7
  usecase "Nhận xét, chấm điểm (1 điểm/GV/đợt) & sửa điểm" as R4
  usecase "Phản hồi hai chiều dưới nhận xét" as R5
  usecase "Xem điểm trung bình báo cáo" as R6
  usecase "Quản lý hội đồng & lịch bảo vệ (API)" as D1
  usecase "Chấm điểm bảo vệ (API)" as D2
  usecase "Tổng hợp & công bố điểm (API)" as D3
  usecase "Xem & đánh dấu đã đọc thông báo" as N1
  usecase "Hỏi đáp Chatbot Gemini AI & báo sai" as C1
  usecase "Quản lý FAQ (API)" as C2
}

L -- R1
L -- R7
L -- R4
L -- R5
L -- R6
L -- D2
L -- D3
L -- C2
TM -- R2
TM -- R6
TM -- D1
TM -- D3
S -- R3
S -- R7
S -- R5
S -- R6
U -- N1
U -- C1

legend bottom left
  (API): đã có API, chưa có giao diện web.
  Công bố điểm: Người đào tạo hoặc giảng viên là chủ tịch hội đồng.
end legend
@enduml
```

</details>

## 3. Flowchart — Lưu đồ nghiệp vụ

### 3.1. Flowchart tổng quát vòng đời đồ án — *Đã tối ưu bố cục*

![Sơ đồ 3.1. Flowchart tổng quát vòng đời đồ án](images/sodo/so-do-3.1.png)

<details>
<summary>Mã PlantUML</summary>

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
  :4. Người đào tạo phân công GV cho nhóm chưa có GV (<= 3 nhóm/GV);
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
  :8. Tạo hội đồng, xếp lịch bảo vệ & chấm điểm\n(mới có API, chưa có giao diện);
  :9. Công bố điểm tổng kết (mới có API);
  :10. Người đào tạo đóng đợt đồ án;
}
stop
@enduml
```

</details>

### 3.2. Flowchart đơn lẻ: Đăng nhập 3 cổng & xác thực

![Sơ đồ 3.2. Flowchart đơn lẻ: Đăng nhập 3 cổng & xác thực](images/sodo/so-do-3.2.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title FLOWCHART: ĐĂNG NHẬP 3 CỔNG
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
    :Cập nhật last_login_at, regenerate session\n& tạo CSRF token, trả 200 kèm role;
    if (Frontend: role khớp cổng đăng nhập?) then (Không)
      :Gọi API logout để hủy phiên;
      :Báo "Tài khoản không thuộc cổng này";
      stop
    else (Có)
      :Chuyển vào /dashboard;
      stop
    endif
  endif
endif
@enduml
```

</details>

### 3.3. Flowchart đơn lẻ: Admin reset mật khẩu & gửi email SMTP

![Sơ đồ 3.3. Flowchart đơn lẻ: Admin reset mật khẩu & gửi email SMTP](images/sodo/so-do-3.3.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title FLOWCHART: RESET MẬT KHẨU & GỬI EMAIL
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

</details>

### 3.4. Flowchart đơn lẻ: Đóng đợt đồ án (`semesters.php`)

![Sơ đồ 3.4. Flowchart đơn lẻ: Đóng đợt đồ án (semesters.php)](images/sodo/so-do-3.4.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title FLOWCHART: ĐÓNG ĐỢT ĐỒ ÁN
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

</details>

### 3.5. Flowchart đơn lẻ: Nộp báo cáo & kiểm tra tệp (`reports.php`)

![Sơ đồ 3.5. Flowchart đơn lẻ: Nộp báo cáo & kiểm tra tệp (reports.php)](images/sodo/so-do-3.5.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title FLOWCHART: NỘP BÁO CÁO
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

</details>

### 3.6. Flowchart đơn lẻ: Chatbot hỏi đáp Gemini AI (`chatbot.php`)

![Sơ đồ 3.6. Flowchart đơn lẻ: Chatbot hỏi đáp Gemini AI (chatbot.php)](images/sodo/so-do-3.6.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title FLOWCHART: CHATBOT HỎI ĐÁP GEMINI AI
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

</details>

## 4. Activity — Biểu đồ hoạt động

### 4.1. Activity tổng quát liên vai trò (Swimlanes) — *Đã tối ưu bố cục*

![Sơ đồ 4.1. Activity tổng quát liên vai trò (Swimlanes)](images/sodo/so-do-4.1.png)

<details>
<summary>Mã PlantUML</summary>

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
  :Phân công GV cho nhóm;
end fork

|#FFFBEB|Sinh viên / Trưởng nhóm|
:Đăng ký / tạo đề tài;

|#FAF5FF|Giảng viên|
:Giao nhiệm vụ & tạo đợt báo cáo;

|#FFFBEB|Sinh viên / Trưởng nhóm|
:Làm nhiệm vụ & nộp báo cáo;

|#FAF5FF|Giảng viên|
:Nhận xét, chấm điểm & trả lời;

|#FFFBEB|Sinh viên / Trưởng nhóm|
:Phản hồi nhận xét & xem điểm;

|#F0FDF4|Người đào tạo|
:Quản lý hội đồng & lịch bảo vệ\n(mới có API);

|#FAF5FF|Giảng viên|
:Chấm điểm bảo vệ\n(mới có API);

|#F0FDF4|Người đào tạo|
:Công bố điểm & đóng đợt đồ án;

|#EFF6FF|Quản trị viên|
:Theo dõi dữ liệu chỉ đọc;
stop
@enduml
```

</details>

### 4.2. Activity đơn lẻ: Đề tài (Gợi ý / Tạo & Tham gia / Đăng ký)

![Sơ đồ 4.2. Activity đơn lẻ: Đề tài (Gợi ý / Tạo & Tham gia / Đăng ký)](images/sodo/so-do-4.2.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ACTIVITY: GỢI Ý / TẠO & THAM GIA / ĐĂNG KÝ ĐỀ TÀI
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 30
skinparam ranksep 40
skinparam activity {
  BackgroundColor #FFFFFF
  BorderColor #475569
  FontSize 12
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

|#FFFBEB|Trưởng nhóm|
start
switch (Chọn hình thức?)
case (Đăng ký đề tài có sẵn)
  :Chọn đề tài open\ncòn chỉ tiêu;
  |#F8FAFC|Hệ thống (topics.php)|
  :Kiểm tra nhóm, đợt mở\n& chưa có đề tài;
  :Tạo đăng ký\n(approved);
case (Tạo và tham gia ngay)
  |#FFFBEB|Trưởng nhóm|
  :Nhập mã, tên,\nmô tả đề tài;
  |#F8FAFC|Hệ thống (topics.php)|
  :Kiểm tra nhóm, đợt mở\n& chưa có đề tài;
  :Tạo đề tài (open)\n& đăng ký (approved);
case (Gửi gợi ý)
  |#FFFBEB|Trưởng nhóm|
  :Nhập đề xuất đề tài;
  |#F8FAFC|Hệ thống (topics.php)|
  :Tạo gợi ý\n(pending);
  |#F0FDF4|Người đào tạo|
  if (Duyệt gợi ý?) then (Đồng ý)
    |#F8FAFC|Hệ thống (topics.php)|
    :Tạo đề tài (open)\n& cập nhật gợi ý;
  else (Từ chối)
    |#F0FDF4|Người đào tạo|
    :Từ chối (rejected);
  endif
endswitch
|#FFFBEB|Trưởng nhóm|
stop
@enduml
```

</details>

### 4.3. Activity đơn lẻ: Phân công giảng viên ngẫu nhiên

![Sơ đồ 4.3. Activity đơn lẻ: Phân công giảng viên ngẫu nhiên](images/sodo/so-do-4.3.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ACTIVITY: PHÂN CÔNG GIẢNG VIÊN NGẪU NHIÊN
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 30
skinparam ranksep 40
skinparam activity {
  BackgroundColor #FFFFFF
  BorderColor #475569
  FontSize 12
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

|#F0FDF4|Người đào tạo|
start
:Bấm Phân công ngẫu nhiên & xác nhận;
|#F8FAFC|Hệ thống (groups.php)|
:BEGIN: khóa giảng viên active,\nđọc phân công hiện có (giữ nguyên);
:Lấy các nhóm chưa giải tán\nvà CHƯA có giảng viên;
if (Có nhóm chưa có giảng viên?) then (Không)
  :COMMIT, trả 200:\nTất cả nhóm đã có giảng viên;
  stop
else (Có)
  if (Đủ chỗ trống?\n(mỗi GV tối đa 3 nhóm)) then (Không)
    :ROLLBACK, trả 409;
    stop
  else (Có)
    :Xáo trộn danh sách giảng viên & nhóm;
    repeat
      :Chọn giảng viên đang có ít nhóm nhất (< 3)\n& thêm vào group_lecturers;
    repeat while (Còn nhóm chưa có giảng viên?) is (Còn)
    ->Hết;
    :Gửi thông báo cho giảng viên\nđược thêm nhóm mới;
    :COMMIT, trả 200 kèm danh sách phân công;
  endif
endif
|#F0FDF4|Người đào tạo|
:Xem kết quả phân công;
stop
@enduml
```

</details>

### 4.4. Activity đơn lẻ: Nhiệm vụ & Tiến độ

![Sơ đồ 4.4. Activity đơn lẻ: Nhiệm vụ & Tiến độ](images/sodo/so-do-4.4.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ACTIVITY: NHIỆM VỤ & TIẾN ĐỘ
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 30
skinparam ranksep 40
skinparam activity {
  BackgroundColor #FFFFFF
  BorderColor #475569
  FontSize 12
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

|#EFF6FF|Trưởng nhóm / Giảng viên|
start
:Tạo hoặc sửa nhiệm vụ;
:Giao cho thành viên active;
|#FFFBEB|Sinh viên được giao|
:Nhận thông báo nhiệm vụ;
|#EFF6FF|Trưởng nhóm / Giảng viên|
switch (Xử lý nhiệm vụ?)
case (Làm tiếp)
  |#FFFBEB|Sinh viên được giao|
  :Bắt đầu làm\n(in_progress);
  :Hoàn thành\n(completed);
case (Hủy)
  |#EFF6FF|Trưởng nhóm / Giảng viên|
  :Trưởng nhóm hủy\n(cancelled);
case (Tạo nhầm)
  |#F0FDF4|Người đào tạo|
  :Xóa nhiệm vụ;
endswitch
|#EFF6FF|Trưởng nhóm / Giảng viên|
:Xem tiến độ nhóm;
stop
@enduml
```

</details>

### 4.5. Activity đơn lẻ: Hội đồng, Lịch bảo vệ & Công bố điểm

![Sơ đồ 4.5. Activity đơn lẻ: Hội đồng, Lịch bảo vệ & Công bố điểm](images/sodo/so-do-4.5.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title ACTIVITY: BẢO VỆ & CÔNG BỐ ĐIỂM (MỚI CÓ API)
skinparam shadowing false
skinparam roundcorner 10
skinparam nodesep 30
skinparam ranksep 40
skinparam activity {
  BackgroundColor #FFFFFF
  BorderColor #475569
  FontSize 12
  DiamondBackgroundColor #FEF3C7
  DiamondBorderColor #D97706
}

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

</details>

## 5. Sequence — Biểu đồ tuần tự

### 5.1. Sequence tổng quát cho mọi request ghi (Session + CSRF) — *Đã tối ưu bố cục*

![Sơ đồ 5.1. Sequence tổng quát cho mọi request ghi (Session + CSRF)](images/sodo/so-do-5.1.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE TỔNG QUÁT CHO MỌI REQUEST GHI (SESSION + CSRF)
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.2. Sequence đơn lẻ: Đăng nhập & cập nhật hồ sơ / avatar (`auth.php`)

![Sơ đồ 5.2. Sequence đơn lẻ: Đăng nhập & cập nhật hồ sơ / avatar (auth.php)](images/sodo/so-do-5.2.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: ĐĂNG NHẬP & CẬP NHẬT HỒ SƠ
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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
alt role không khớp cổng đăng nhập
  UI -> Auth : POST ?action=logout
  Auth --> UI : 200 (đã hủy phiên)
  UI --> User : Báo tài khoản không thuộc cổng này
else role khớp
  UI --> User : Chuyển vào /dashboard
end

User -> UI : Sửa hồ sơ & chọn ảnh avatar
UI -> Auth : POST ?action=profile_update (multipart + CSRF)
Auth -> Auth : Kiểm tra finfo MIME, getimagesize, <= 5MB
Auth -> FS : Lưu tệp ảnh ngẫu nhiên (48 hex)
Auth -> DB : UPDATE users SET full_name, email, phone, department, avatar_url
Auth --> UI : 200 { data: updatedProfile }
@enduml
```

</details>

### 5.3. Sequence đơn lẻ: Quản lý tài khoản & Reset mật khẩu SMTP (`users.php`)

![Sơ đồ 5.3. Sequence đơn lẻ: Quản lý tài khoản & Reset mật khẩu SMTP (users.php)](images/sodo/so-do-5.3.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: RESET MẬT KHẨU & GỬI EMAIL
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.4. Sequence đơn lẻ: Quản lý đợt đồ án (`semesters.php`)

![Sơ đồ 5.4. Sequence đơn lẻ: Quản lý đợt đồ án (semesters.php)](images/sodo/so-do-5.4.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: ĐÓNG ĐỢT ĐỒ ÁN
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.5. Sequence đơn lẻ: Quản lý & đăng ký đề tài (`topics.php`)

![Sơ đồ 5.5. Sequence đơn lẻ: Quản lý & đăng ký đề tài (topics.php)](images/sodo/so-do-5.5.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: GỢI Ý, DUYỆT & ĐĂNG KÝ ĐỀ TÀI
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.6. Sequence đơn lẻ: Tạo nhóm & phân công giảng viên (`groups.php`)

![Sơ đồ 5.6. Sequence đơn lẻ: Tạo nhóm & phân công giảng viên (groups.php)](images/sodo/so-do-5.6.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: TẠO NHÓM & PHÂN CÔNG GIẢNG VIÊN
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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
API -> DB : BEGIN: khóa GV, đọc phân công hiện có & nhóm chưa có GV
API -> DB : INSERT group_lecturers cho nhóm chưa có GV (GV ít nhóm nhất, <= 3/GV)
note right of DB : Phân công cũ giữ nguyên
API -> DB : INSERT notifications cho GV được thêm nhóm
API -> DB : COMMIT
API --> UI : 200 { data: assignments }
@enduml
```

</details>

### 5.7. Sequence đơn lẻ: Nhiệm vụ & tiến độ (`tasks.php`, `progress.php`)

![Sơ đồ 5.7. Sequence đơn lẻ: Nhiệm vụ & tiến độ (tasks.php, progress.php)](images/sodo/so-do-5.7.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: NHIỆM VỤ & TIẾN ĐỘ
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.8. Sequence đơn lẻ: Nộp báo cáo, chấm điểm & phản hồi (`reports.php`)

![Sơ đồ 5.8. Sequence đơn lẻ: Nộp báo cáo, chấm điểm & phản hồi (reports.php)](images/sodo/so-do-5.8.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: NỘP BÁO CÁO, CHẤM ĐIỂM & PHẢN HỒI
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.9. Sequence đơn lẻ: Hội đồng, lịch bảo vệ & điểm tổng kết (`defense.php`)

![Sơ đồ 5.9. Sequence đơn lẻ: Hội đồng, lịch bảo vệ & điểm tổng kết (defense.php)](images/sodo/so-do-5.9.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: BẢO VỆ & ĐIỂM TỔNG KẾT (MỚI CÓ API)
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.10. Sequence đơn lẻ: Thông báo (`notifications.php`)

![Sơ đồ 5.10. Sequence đơn lẻ: Thông báo (notifications.php)](images/sodo/so-do-5.10.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: THÔNG BÁO
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.11. Sequence đơn lẻ: Chatbot hỏi đáp Gemini AI (`chatbot.php`)

![Sơ đồ 5.11. Sequence đơn lẻ: Chatbot hỏi đáp Gemini AI (chatbot.php)](images/sodo/so-do-5.11.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: CHATBOT HỎI ĐÁP GEMINI AI
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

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

</details>

### 5.12. Sequence đơn lẻ: Mời thành viên & chấp nhận lời mời (`groups.php`, `notifications.php`)

![Sơ đồ 5.12. Sequence đơn lẻ: Mời thành viên & chấp nhận lời mời (groups.php, notifications.php)](images/sodo/so-do-5.12.png)

<details>
<summary>Mã PlantUML</summary>

```plantuml
@startuml
title SEQUENCE: MỜI THÀNH VIÊN & PHẢN HỒI LỜI MỜI
autonumber
skinparam shadowing false
skinparam sequenceMessageAlign center
skinparam maxMessageSize 210
skinparam participant {
  BackgroundColor #EFF6FF
  BorderColor #2563EB
}
skinparam database {
  BackgroundColor #FEF3C7
  BorderColor #D97706
}
skinparam actor {
  BackgroundColor #DBEAFE
  BorderColor #1E40AF
}
skinparam ArrowColor #334155
hide footbox

actor "Trưởng nhóm" as TL
actor "Sinh viên được mời" as Stu
participant "TeamsPage" as UI
participant "NotificationsPage" as Noti
participant "groups.php" as API
participant "notifications.php" as NAPI
database "MySQL" as DB

TL -> UI : Chọn sinh viên & gửi lời mời
UI -> API : POST ?action=invite { group_id, invited_user_id, message }
API -> DB : Kiểm tra quyền trưởng nhóm, hạn 2 ngày, sinh viên chưa có nhóm trong đợt
API -> DB : BEGIN: INSERT group_invitations (pending) & notifications, COMMIT
API --> UI : 201 { id, invite_code }

Stu -> Noti : Mở trang Thông báo
Noti -> NAPI : GET ?action=notifications
NAPI -> DB : SELECT notifications
NAPI --> Noti : 200 (lời mời kèm trạng thái)
Stu -> Noti : Bấm Xem lời mời
Noti -> UI : Chuyển sang trang Nhóm

alt Chấp nhận
  Stu -> UI : Bấm Chấp nhận
  UI -> API : PATCH ?action=respond_invitation { invitation_id, status: 'accepted' }
  API -> DB : BEGIN: khóa lời mời, kiểm tra hạn & số thành viên tối đa
  API -> DB : INSERT group_members, UPDATE lời mời = accepted, COMMIT
  API --> UI : 200 (đã vào nhóm)
else Từ chối
  Stu -> UI : Bấm Từ chối
  UI -> API : PATCH ?action=respond_invitation { invitation_id, status: 'rejected' }
  API -> DB : UPDATE lời mời = rejected
  API --> UI : 200
end
@enduml
```

</details>
