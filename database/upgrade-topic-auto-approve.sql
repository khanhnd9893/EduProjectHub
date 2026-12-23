USE eduprojecthub;

UPDATE topic_registrations
SET status = 'approved',
    reviewed_by = registered_by,
    reviewed_at = COALESCE(reviewed_at, CURRENT_TIMESTAMP)
WHERE status = 'pending';
