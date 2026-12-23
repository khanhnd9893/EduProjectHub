USE eduprojecthub;

ALTER TABLE project_topics
    MODIFY COLUMN status ENUM('draft', 'open', 'closed', 'deleted')
    NOT NULL DEFAULT 'draft';
