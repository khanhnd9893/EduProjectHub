# Database setup for XAMPP

The application uses one MySQL database, `eduprojecthub`, and one shared account model. The PHP APIs, React services, and SQL schemas all use the same IDs and status values.

## Import everything at once (new installation)

For a new/empty installation, use [`filetong/eduprojecthub-xampp.sql`](./filetong/eduprojecthub-xampp.sql). It combines the active core schemas, feature schemas, triggers, views, and demo data into one phpMyAdmin import.

1. In XAMPP Control Panel, start **MySQL**.
2. Open `http://localhost/phpmyadmin`.
3. Use **Import** from the phpMyAdmin home page (do not select an existing database first).
4. Choose `database\filetong\eduprojecthub-xampp.sql`, keep the format as **SQL**, and click **Import**.
5. After a successful import, the database `eduprojecthub` contains the demo data. Demo accounts `sv`, `truongnhom`, `gv`, `daotao`, and `admin` use password `123456`.

**Do not import this all-in-one file into a database that contains data.** The demo seed uses fixed IDs and is intended for a fresh demo database. Back up existing data and follow the existing-database instructions below instead.

The separate FR01 SQL draft is not imported as-is: it creates a different database, drops `users`, and defines role/status/session fields that conflict with this application's API. The combined package keeps the current demo accounts and adds compatible optional profile fields to `users`. `users.role` supports `admin`, `student`, `team_leader`, `lecturer`, and `training_manager`; account state uses `users.account_status`, and login sessions use PHP's session cookie. No unused `roles` or `user_sessions` tables are created.

## Fresh installation

Import in phpMyAdmin in this order:

1. `Tai_khoan.sql` — database and `users`.
2. `quan_ly_do_an.sql`
3. `quan_ly_nhom.sql`
4. `quan_ly_thanh_vien.sql`
5. `quan_ly_loi_moi.sql`
6. `quan_ly_yeu_cau.sql`
7. `phan_cong_giang_vien.sql`
8. `quan_ly_nhiem_vu.sql`
9. `kiem_tra_tien_do.sql`
10. `tao_view.sql`
11. `file examp.sql` — optional demo users, groups, assignments, and a task. Import once, after the core schema.
12. `bao_cao_do_an.sql`
13. `bao_ve_diem_so.sql`
14. `chatbot-faqs.sql`
15. Optional demo data: `expam_bao_ve_diem_so.sql` and `exam_chatbot-faqs.sql`. Report periods are created by the training manager in the application.
16. `quan_ly_de_tai.sql` — topic, registration, suggestion, and notification tables; demo topic data, task notification triggers, and report-feedback notifications for group members.
17. `danh_sach_de_tai.sql` — optional additional demo topic data.

The demo accounts are `sv`, `truongnhom`, `gv`, `daotao`, and `admin`; each has password `123456`. The `truongnhom` account leads the demo group `N03`, and the demo lecturer is assigned two groups, as required by the API access policy. Change these passwords before exposing the site outside a local development machine.

The feature schemas use `student_groups`, `project_rounds`, and `users` from the core schema. Reports and defense schedules belong to a group; user/lecturer/student IDs always reference `users.id`. Semester/round data uses `project_rounds`. All scores use a 0–10 scale. FAQ visibility supports all five roles. The chat FAQ and history tables are created by `chatbot-faqs.sql`.

The `team_leader` account role inherits student capabilities. Creating a group through the backend promotes its creator from `student` to `team_leader`; management rights still depend on `student_groups.leader_user_id` and `group_members.member_role` for that specific group. The account role alone does not grant management rights over unrelated groups. The current backend gives `training_manager` access to existing round, topic, group-assignment, progress, report, and defense workflows. Administrators can use `users.php` to create/search/update/delete accounts, assign one of the five fixed roles, set account status, and initialize/reset passwords; password hashes are never returned. Physical deletion is blocked while any foreign-key record refers to the account, and the active administrator cannot delete themself or the last active administrator. Fine-grained custom permission toggles, system configuration, audit logs, and backup/restore remain unimplemented.

The SQL files use `CREATE TABLE IF NOT EXISTS` and do not drop application data. The trigger and view scripts replace only their own triggers/views. Back up the database before applying schema changes to a database with existing data.

## Existing databases

`Tai_khoan.sql` does not alter a `users` table that already exists. For an older `eduprojecthub` database created before username login was added, back it up and run `upgrade-users-username.sql` once. It assigns temporary usernames `user<ID>`; update them to the intended login names afterward.

For an existing database, do not re-import `file examp.sql`. Back up first, run the username migration if required, then import any missing core table scripts and the three feature schemas. The `CREATE TABLE IF NOT EXISTS` scripts preserve existing rows; re-importing the trigger/view files only replaces those database objects.

For an existing database that already has `group_invitations`, back it up and run [`upgrade-group-invitation-code.sql`](./upgrade-group-invitation-code.sql) once to add and populate unique invitation codes. New databases already get this column from `quan_ly_loi_moi.sql`.

For an existing database, back it up and run [`upgrade-user-roles.sql`](./upgrade-user-roles.sql) once after `Tai_khoan.sql` and `chatbot-faqs.sql` are installed. Then rerun `kiem_tra_tien_do.sql` so the group-membership triggers accept both student account roles. The migrations expand the account-role and FAQ-visibility enums without changing existing role values.

For existing databases, first ensure the reports, defense schedules, tasks, and chatbot tables are installed, then back up and run [`quan_ly_de_tai.sql`](./quan_ly_de_tai.sql) to create the topic, registration, suggestion, and notification tables. It also installs task notification triggers. [`danh_sach_de_tai.sql`](./danh_sach_de_tai.sql) contains optional demo topic data. The all-in-one package includes all current schema and trigger changes.

For an existing database, run [`upgrade-m6-wireframe-support.sql`](./upgrade-m6-wireframe-support.sql) after the report and chatbot schemas are installed. It adds report attachment links and student replies, plus chatbot answer-feedback storage. The migration is additive and safe to re-run.

Run [`upgrade-report-lecturer-replies.sql`](./upgrade-report-lecturer-replies.sql) after the report reply table exists to allow the feedback author to reply to students. Existing student replies are preserved.

For an existing database, run [`upgrade-report-score-notifications.sql`](./upgrade-report-score-notifications.sql) after the reports, replies, and notifications tables are installed. It updates the triggers so all active group members are notified when report feedback or its score changes, notifies the lecturer with the group name when a student replies, and backfills notifications for existing replies.

For an existing database, run [`upgrade-topic-soft-delete.sql`](./upgrade-topic-soft-delete.sql) once to allow deleted topics to be archived for admin-only visibility. Run [`upgrade-topic-auto-approve.sql`](./upgrade-topic-auto-approve.sql) once to automatically confirm topic registrations that were pending before self-registration was enabled. Run [`upgrade-topic-suggestions.sql`](./upgrade-topic-suggestions.sql) to add the separate review queue for team-leader topic suggestions; installations that have already run the updated `quan_ly_de_tai.sql` do not need this migration.


Do not import `xac_thuc.sql`: it is retired because its previous version created a second database, dropped `users`, and used a conflicting role/status schema. Do not import `file examp.sql` more than once.

## PHP connection

`database/database.php` is the single PDO connection used by every endpoint. XAMPP defaults are `DB_HOST=localhost`, `DB_PORT=3306`, `DB_NAME=eduprojecthub`, `DB_USER=root`, and an empty `DB_PASSWORD`. Override them with PHP environment variables when needed. Do not use the local root account in a deployed environment.

## API contract

The frontend uses camelCase models; PHP and MySQL use snake_case fields. `src/api/*Api.js` owns that mapping. API responses use `{ "data": ... }`; errors use `{ "error": "..." }`. Mutating requests use the PHP session cookie and `X-CSRF-Token`.

`POST groups.php?action=invite` returns the generated `invite_code`. `GET groups.php?action=sent_invitations` lists invitations for the signed-in student's own groups; administrators and training managers can list all sent invitations. Invitation codes are also included in the recipient's `GET groups.php?action=invitations` response.

Topics use `topics.php` actions `GET topics/registrations/suggestions`, `POST create/register`, and `PATCH update/review_suggestion`. A reviewed suggestion accepted by a training manager becomes a public topic; creating and joining a topic directly is a separate leader action. Notifications use `notifications.php` actions `GET notifications` and `PATCH read/read_all`; task notifications include current task due-date and status data. `POST reports.php?action=feedback` lets an assigned lecturer submit report feedback, and `PATCH reports.php?action=update_feedback_score` lets that lecturer update the score on their own feedback. Database triggers notify all active group members when feedback or its score changes, and notify the lecturer when a student replies. Defense schedule changes also notify group members. FAQ rows default to visibility `all`; set `visibility` to one of the five roles to restrict the audience. Team leaders can also view FAQs scoped to students.

Report submission accepts an optional `attachment_link` URL. `GET reports.php?action=report` returns it with each version and includes student replies under each feedback item. `GET reports.php?action=download&version_id=...` checks group access before streaming the file. Chatbot session listings include `message_count`; `POST chatbot.php?action=answer_feedback` records that an assistant answer was marked incorrect by the owner of its conversation.

The report workspace displays a group-level average from `GET reports.php?action=report_scores`: each lecturer's latest score for a report round is counted once, then scored report rounds are averaged equally. Scores remain tied to the report round when a newer submission version is uploaded. This is separate from the existing defense final grades returned by `action=grades`, which are not overwritten.

| Feature | PHP endpoint | Actions |
|---|---|---|
| Authentication | `auth.php` | `POST login`, `GET me`, `POST logout` |
| Account management | `users.php` | Admin-only `GET users`, `POST create`, `PATCH update`, `DELETE delete` (blocked while referenced) |
| Groups | `groups.php` | `GET groups/group/available_students/requests/invitations/sent_invitations/lecturer_assignments`, `POST create/request/invite/activate/assign_lecturer/add_member`, `PATCH update/review_request/respond_invitation/transfer_leader`, `DELETE remove_member/leave_group/dissolve` |
| Topics | `topics.php` | `GET topics/registrations/suggestions`, `POST create/register`, `PATCH update/review_suggestion` |
| Notifications | `notifications.php` | `GET notifications`, `PATCH read/read_all` |
| Tasks | `tasks.php` | tasks, task, create/update/status/delete |
| Progress | `progress.php` | group progress |
| Semester rounds | `semesters.php` | `GET semesters/semester` (admin read-only), `POST create`, `PATCH update`, `DELETE/POST delete` (training manager) |
| Reports and grades | `reports.php` | `GET reports/report/download/report_scores/grades`, `POST submit/feedback/reply_feedback` |
| Chatbot | `chatbot.php` | `GET faqs/sessions/messages/manage_faqs`, `POST send/answer_feedback/create_faq`, `PATCH update_faq` |

Report uploads accept PDF/DOC/DOCX/ZIP up to 100 MiB. Files are stored under `Code/Backend/storage/reports`, which denies direct Apache access; only metadata is returned by the API. For Apache with mod_php and AllowOverride enabled, `Code/Backend/.htaccess` sets `upload_max_filesize` to 100M and `post_max_size` to 110M. For other servers configure those PHP limits, enable `file_uploads`, and ensure any web server or proxy body limit also permits at least 110 MiB.

Profile avatars accept JPEG, PNG, or WebP images up to 5 MB and 4096 x 4096 pixels. Files are stored under `Code/Backend/storage/avatars` and streamed through the authenticated `auth.php?action=avatar` endpoint.

## Authorization rules

- Every API request uses the signed-in user ID and current role from the database; the browser's cached user object is not an authorization source. Frontend route checks only control navigation and are not a replacement for API authorization.
- The supported account roles are `admin`, `student`, `team_leader`, `lecturer`, and `training_manager`. The frontend uses their uppercase equivalents.
- Admins can read cross-group data and manage accounts/assign the five fixed roles, but cannot write academic workflows. Training managers manage rounds and other assigned coordination workflows; system settings, audit/login history, backup, and restore APIs are not implemented.
- Students and team leaders can use student workflows. Access to a specific group still requires active membership or being that group's `leader_user_id`; only that group's leader can perform leader actions. A `team_leader` account role does not grant management rights over unrelated groups.
- Lecturers can view all student/leader groups (including newly created `forming` and deleted `dissolved` groups) in `groups.php` in read-only mode. For tasks, progress, reports, topic registrations, and defense schedules, lecturers can only access groups assigned to them; they can create report rounds for assigned groups, provide report feedback, edit scores on their own feedback, manage chatbot FAQs, and use the implemented topic workflows, but cannot cancel or delete tasks or change task status. When a lecturer submits or updates a score with feedback, all active members of that group receive a notification containing the score. When a student replies to feedback, the lecturer who wrote it receives a notification.
- Training managers coordinate round, topic, group-assignment, and defense workflows, and can edit existing report rounds but cannot create them. Admins can view all semester rounds but cannot create or update them.
- Students may access only their active groups (and groups they lead). Only a group's leader can manage its group and tasks; assigned students can update their own task status. Admins can read all groups and tasks but cannot change them.
- Lecturers can read student/leader groups in `groups.php` (without changing group membership or group information) and read/grade assigned groups in task/progress/report workflows.
- Admins can read all groups and related academic data; account management is their only write access.
- Students can submit reports only for groups they actively belong to. Users can read report/grade/chat records only within their authorized scope.
- Chatbot sessions and messages are private to the signed-in user.
- Chatbot FAQ answers are filtered by `chatbot_faqs.visibility` on both list and response matching.
