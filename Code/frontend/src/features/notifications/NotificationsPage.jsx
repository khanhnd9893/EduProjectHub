import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeading from '../../components/PageHeading.jsx'
import notificationApi from '../../api/notificationApi.js'

const invitationStatusLabels = {
  pending: 'Đang chờ phản hồi',
  accepted: 'Đã chấp nhận',
  rejected: 'Đã từ chối',
  cancelled: 'Đã hủy',
  expired: 'Đã hết hạn',
}

const minuteInMs = 60 * 1000
const hourInMs = 60 * minuteInMs
const dayInMs = 24 * hourInMs

function formatTime(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Không rõ thời gian'
    : date.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
}

function formatTaskTimeRemaining(dueAt, status, now) {
  if (now === null) {
    return 'Đang tính thời hạn...'
  }
  if (!dueAt) {
    return status ? 'Chưa đặt thời hạn' : 'Không còn dữ liệu nhiệm vụ'
  }
  if (status === 'completed') {
    return 'Đã hoàn thành'
  }
  if (status === 'cancelled') {
    return 'Nhiệm vụ đã hủy'
  }
  if (status === 'graded') {
    return 'Báo cáo đã được chấm'
  }
  if (status === 'closed') {
    return 'Báo cáo đã đóng'
  }

  const deadline = new Date(dueAt.replace(' ', 'T')).getTime()
  if (Number.isNaN(deadline)) {
    return 'Không xác định được thời hạn'
  }

  const difference = deadline - now
  const absoluteDifference = Math.abs(difference)
  const totalMinutes = Math.max(1, Math.ceil(absoluteDifference / minuteInMs))
  const days = Math.floor(totalMinutes / (dayInMs / minuteInMs))
  const hours = Math.floor(
    (totalMinutes % (dayInMs / minuteInMs)) / (hourInMs / minuteInMs),
  )
  const minutes = totalMinutes % (hourInMs / minuteInMs)
  const remaining = [
    days > 0 ? `${days} ngày` : null,
    hours > 0 ? `${hours} giờ` : null,
    minutes > 0 ? `${minutes} phút` : null,
  ]
    .filter(Boolean)
    .slice(0, 2)
    .join(' ')

  return difference > 0 ? `Còn ${remaining}` : `Quá hạn ${remaining}`
}

function isTaskOverdue(dueAt, status, now) {
  if (
    !dueAt ||
    now === null ||
    ['completed', 'cancelled', 'closed', 'graded'].includes(status)
  ) {
    return false
  }
  const deadline = new Date(dueAt.replace(' ', 'T')).getTime()
  return !Number.isNaN(deadline) && deadline <= now
}

function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [now, setNow] = useState(null)

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), minuteInMs)
    return () => window.clearInterval(intervalId)
  }, [])

  async function loadNotifications() {
    setNotifications(await notificationApi.list())
    setNow(Date.now())
    window.dispatchEvent(new Event('notifications:updated'))
  }

  useEffect(() => {
    let active = true
    notificationApi
      .list()
      .then((items) => {
        if (active) {
          setNotifications(items)
          setNow(Date.now())
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Không thể tải thông báo.')
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  async function handleMarkRead(id) {
    setError('')
    try {
      await notificationApi.markRead(id)
      await loadNotifications()
    } catch (updateError) {
      setError(updateError.message || 'Không thể đánh dấu thông báo.')
    }
  }

  async function handleMarkAllRead() {
    setError('')
    try {
      await notificationApi.markAllRead()
      await loadNotifications()
    } catch (updateError) {
      setError(updateError.message || 'Không thể cập nhật thông báo.')
    }
  }

  const unreadCount = notifications.filter((notification) => !notification.isRead).length

  return (
    <section className="dashboard-page">
      <PageHeading
        title="Thông báo"
        description="Thông báo phân công nhóm, nhiệm vụ, nhận xét báo cáo và lịch bảo vệ."
        status={`${unreadCount} chưa đọc`}
      />
      {error && <p className="alert-error" role="alert">{error}</p>}
      {unreadCount > 0 && (
        <button className="button-secondary" onClick={handleMarkAllRead} type="button">
          Đánh dấu tất cả đã đọc
        </button>
      )}
      {isLoading ? (
        <p role="status">Đang tải thông báo...</p>
      ) : notifications.length === 0 ? (
        <section className="workspace-panel teams-message">Bạn chưa có thông báo.</section>
      ) : (
        <section className="workspace-panel">
          <ul className="notification-list">
            {notifications.map((notification) => {
              const isGroupAssignment = [
                'lecturer_assignment',
                'team_invitation',
                'report_feedback',
                'report_feedback_reply',
                'task_assigned',
                'task_deadline_updated',
                'report_assigned',
              ].includes(notification.type)
              const notificationBody =
                notification.type === 'report_feedback_reply' &&
                notification.feedbackGroupName &&
                notification.body
                  ? notification.body.replace(
                    ` trong nhóm ${notification.feedbackGroupName}`,
                    '',
                  )
                  : notification.body
              return (
              <li
                className={[
                  notification.isRead ? '' : 'notification-unread',
                  isGroupAssignment ? 'notification-highlight' : '',
                ].filter(Boolean).join(' ')}
                key={notification.id}
              >
                <div>
                  {isGroupAssignment && (
                    <span className="notification-highlight-badge">
                      {notification.type === 'report_feedback_reply'
                        ? 'Phản hồi từ nhóm'
                        : notification.type === 'team_invitation'
                          ? 'Lời mời vào nhóm'
                          : 'Thông báo cho nhóm'}
                    </span>
                  )}
                  <strong>{notification.title}</strong>
                  {notificationBody && <p className="muted">{notificationBody}</p>}
                  {notification.type === 'team_invitation' &&
                    notification.invitationStatus && (
                      <p className="muted">
                        <strong>Trạng thái lời mời: </strong>
                        {invitationStatusLabels[notification.invitationStatus] ||
                          notification.invitationStatus}
                      </p>
                    )}
                  {notification.type === 'report_feedback_reply' &&
                    notification.feedbackGroupName && (
                      <p className="muted">
                        <strong>Nhóm thực hiện: </strong>
                        {notification.feedbackGroupName}
                      </p>
                    )}
                  {['task', 'report'].includes(notification.entityType) && (
                    <p
                      className={`notification-deadline${isTaskOverdue(
                        notification.entityType === 'task'
                          ? notification.taskDueAt
                          : notification.reportDeadline,
                        notification.entityType === 'task'
                          ? notification.taskStatus
                          : notification.reportStatus,
                        now,
                      ) ? ' notification-deadline--overdue' : ''}`}
                      role="status"
                    >
                      {notification.entityType === 'task'
                        ? 'Thời hạn nhiệm vụ: '
                        : 'Hạn nộp báo cáo: '}
                      {formatTaskTimeRemaining(
                        notification.entityType === 'task'
                          ? notification.taskDueAt
                          : notification.reportDeadline,
                        notification.entityType === 'task'
                          ? notification.taskStatus
                          : notification.reportStatus,
                        now,
                      )}
                    </p>
                  )}
                  <time className="muted" dateTime={notification.createdAt}>{formatTime(notification.createdAt)}</time>
                </div>
                <div className="invitation-actions">
                  {notification.type === 'team_invitation' &&
                    (!notification.invitationStatus ||
                      notification.invitationStatus === 'pending') && (
                      <Link className="button-secondary" to="/teams">
                        Xem lời mời
                      </Link>
                    )}
                  {!notification.isRead && (
                    <button className="button-secondary" onClick={() => handleMarkRead(notification.id)} type="button">
                      Đã đọc
                    </button>
                  )}
                </div>
              </li>
              )
            })}
          </ul>
        </section>
      )}
    </section>
  )
}

export default NotificationsPage
