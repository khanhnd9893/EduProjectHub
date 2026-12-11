import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth.js'
import { canAccessPage, roleLabel } from '../utils/roles.js'
import ChatbotWidget from '../features/chatbot/ChatbotWidget.jsx'
import notificationApi from '../api/notificationApi.js'

function getInitials(name) {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U'
  )
}

function AccountAvatar({ name, avatarUrl }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <span className="account-avatar" aria-hidden="true">
      {avatarUrl && !imageFailed ? (
        <img alt="" onError={() => setImageFailed(true)} src={avatarUrl} />
      ) : (
        getInitials(name)
      )}
    </span>
  )
}

function MainLayout() {
  const { user, role, logout } = useAuth()
  const [error, setError] = useState('')
  const [notificationError, setNotificationError] = useState('')
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false)

  useEffect(() => {
    let isCurrent = true

    async function refreshUnreadNotifications() {
      try {
        const notifications = await notificationApi.list(100)
        if (isCurrent) {
          setHasUnreadNotifications(
            notifications.some((notification) => !notification.isRead),
          )
          setNotificationError('')
        }
      } catch (loadError) {
        if (isCurrent) {
          setNotificationError(
            loadError.message || 'Không thể kiểm tra thông báo chưa đọc.',
          )
        }
      }
    }

    function refreshWhenVisible() {
      if (document.visibilityState === 'visible') {
        refreshUnreadNotifications()
      }
    }

    refreshUnreadNotifications()
    const intervalId = window.setInterval(refreshUnreadNotifications, 30000)
    window.addEventListener('focus', refreshUnreadNotifications)
    window.addEventListener('notifications:updated', refreshUnreadNotifications)
    document.addEventListener('visibilitychange', refreshWhenVisible)

    return () => {
      isCurrent = false
      window.clearInterval(intervalId)
      window.removeEventListener('focus', refreshUnreadNotifications)
      window.removeEventListener('notifications:updated', refreshUnreadNotifications)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [])

  async function handleLogout() {
    setError('')
    try {
      await logout()
    } catch (logoutError) {
      setError(logoutError.message || 'Không thể đăng xuất khỏi backend.')
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/dashboard">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 7.5 12 4l8 3.5-8 3.5-8-3.5Z" />
              <path d="M7 9v5.5c2.8 2.4 7.2 2.4 10 0V9M20 8v6" />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>EduProjectHub</strong>
            <small>QUẢN LÝ ĐỒ ÁN</small>
          </span>
        </NavLink>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <NavLink to="/dashboard">Tổng quan</NavLink>
          <NavLink to="/profile">Hồ sơ</NavLink>
          <NavLink
            aria-label={hasUnreadNotifications ? 'Thông báo, có thông báo chưa đọc' : undefined}
            to="/notifications"
          >
            Thông báo
            {hasUnreadNotifications && (
              <span aria-hidden="true" className="notification-unread-dot" />
            )}
          </NavLink>
          {canAccessPage(role, 'accounts') && <NavLink to="/users">Tài khoản</NavLink>}
          {canAccessPage(role, 'semesters') && <NavLink to="/semesters">Đợt đồ án</NavLink>}
          {canAccessPage(role, 'topics') && (
            <NavLink to="/topics">Đề tài</NavLink>
          )}
          {canAccessPage(role, 'project-work') && (
            <>
              <NavLink to="/teams">Nhóm</NavLink>
              <NavLink to="/tasks">Nhiệm vụ</NavLink>
              <NavLink to="/progress">Tiến độ</NavLink>
              <NavLink to="/reports">Báo cáo</NavLink>
            </>
          )}
        </nav>
        <div className="account-actions">
          <div className="account-identity">
            <AccountAvatar
              key={user?.avatarUrl}
              avatarUrl={user?.avatarUrl}
              name={user?.fullName}
            />
            <span className="account-copy">
              <strong>{user?.fullName || 'Tài khoản'}</strong>
              <small className="role-label">{roleLabel(role)}</small>
            </span>
          </div>
          <button
            aria-label="Đăng xuất"
            className="logout-button"
            type="button"
            onClick={handleLogout}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="M10 5H5.5A1.5 1.5 0 0 0 4 6.5v11A1.5 1.5 0 0 0 5.5 19H10m4-3 4-4-4-4m4 4H9" />
            </svg>
            <span>Đăng xuất</span>
          </button>
        </div>
      </header>
      <main className="page-content">
        {error && <p className="alert-error" role="alert">{error}</p>}
        {notificationError && <p className="alert-error" role="alert">{notificationError}</p>}
        <Outlet />
      </main>
      {canAccessPage(role, 'chatbot') && <ChatbotWidget key={user?.id} />}
    </div>
  )
}

export default MainLayout
