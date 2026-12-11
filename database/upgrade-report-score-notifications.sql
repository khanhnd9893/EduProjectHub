USE eduprojecthub;

DROP TRIGGER IF EXISTS trg_report_feedback_notify_insert;
DROP TRIGGER IF EXISTS trg_report_feedback_score_notify_update;
DROP TRIGGER IF EXISTS trg_report_feedback_replies_notify_insert;
DELIMITER $$
CREATE TRIGGER trg_report_feedback_notify_insert
AFTER INSERT ON report_feedback
FOR EACH ROW
BEGIN
    INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
    SELECT gm.user_id, 'report_feedback',
           IF(NEW.score IS NULL, 'Báo cáo có nhận xét mới', 'Báo cáo có điểm mới'),
           CONCAT(
               NEW.content,
               IF(NEW.score IS NULL, '', CONCAT(' · Điểm: ', CAST(NEW.score AS CHAR), '/10'))
           ),
           'report_version', NEW.report_version_id, NEW.lecturer_user_id
    FROM report_versions rv
    JOIN reports r ON r.id = rv.report_id
    JOIN group_members gm ON gm.group_id = r.group_id AND gm.status = 'active'
    WHERE rv.id = NEW.report_version_id
      AND gm.user_id <> NEW.lecturer_user_id;
END$$

CREATE TRIGGER trg_report_feedback_score_notify_update
AFTER UPDATE ON report_feedback
FOR EACH ROW
BEGIN
    IF NEW.score IS NOT NULL AND NOT (NEW.score <=> OLD.score) THEN
        INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
        SELECT gm.user_id, 'report_feedback', 'Điểm báo cáo được cập nhật',
               CONCAT('Điểm mới: ', CAST(NEW.score AS CHAR), '/10'),
               'report_version', NEW.report_version_id, NEW.lecturer_user_id
        FROM report_versions rv
        JOIN reports r ON r.id = rv.report_id
        JOIN group_members gm ON gm.group_id = r.group_id AND gm.status = 'active'
        WHERE rv.id = NEW.report_version_id
          AND gm.user_id <> NEW.lecturer_user_id;
    END IF;
END$$

CREATE TRIGGER trg_report_feedback_replies_notify_insert
AFTER INSERT ON report_feedback_replies
FOR EACH ROW
BEGIN
    INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
    SELECT rf.lecturer_user_id, 'report_feedback_reply', 'Sinh viên phản hồi nhận xét báo cáo',
           CONCAT(student.full_name, ' trong nhóm ', g.group_name, ' đã phản hồi: ', NEW.content),
           'report_feedback', NEW.feedback_id, NEW.student_user_id
    FROM report_feedback rf
    JOIN report_versions rv ON rv.id = rf.report_version_id
    JOIN reports r ON r.id = rv.report_id
    JOIN student_groups g ON g.id = r.group_id
    JOIN users student ON student.id = NEW.student_user_id
    WHERE rf.id = NEW.feedback_id
      AND rf.lecturer_user_id <> NEW.student_user_id;
END$$
DELIMITER ;

INSERT INTO notifications (user_id, type, title, body, entity_type, entity_id, actor_user_id)
SELECT DISTINCT rf.lecturer_user_id, 'report_feedback_reply', 'Sinh viên phản hồi nhận xét báo cáo',
       CONCAT(student.full_name, ' trong nhóm ', g.group_name, ' đã phản hồi: ', reply.content),
       'report_feedback', reply.feedback_id, reply.student_user_id
FROM report_feedback_replies reply
JOIN report_feedback rf ON rf.id = reply.feedback_id
JOIN report_versions rv ON rv.id = rf.report_version_id
JOIN reports r ON r.id = rv.report_id
JOIN student_groups g ON g.id = r.group_id
JOIN users student ON student.id = reply.student_user_id
WHERE rf.lecturer_user_id <> reply.student_user_id
  AND NOT EXISTS (
      SELECT 1
      FROM notifications existing
      WHERE existing.user_id = rf.lecturer_user_id
        AND existing.type = 'report_feedback_reply'
        AND existing.entity_type = 'report_feedback'
        AND existing.entity_id = reply.feedback_id
        AND existing.actor_user_id = reply.student_user_id
        AND existing.body = CONCAT(student.full_name, ' trong nhóm ', g.group_name, ' đã phản hồi: ', reply.content)
  );
