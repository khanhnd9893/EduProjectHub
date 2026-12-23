import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../../components/StatCard.jsx'
import teamApi from '../../api/teamApi.js'
import taskApi from '../../api/taskApi.js'
import topicApi from '../../api/topicApi.js'
import semesterApi from '../../api/semesterApi.js'
import usersApi from '../../api/usersApi.js'
import { useAuth } from '../../contexts/useAuth.js'
import { isStudentRole } from '../../utils/roles.js'
import './dashboard.css'

const openTaskStatuses = ['todo', 'in_progress']
const activeRoundStatuses = ['open', 'in_progress']
const DAY_MS = 24 * 60 * 60 * 1000

function getLocalDayTimestamp(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function formatDeadline(value, now = new Date()) {
  if (!value) return { date: 'Chưa có hạn', detail: 'Chưa có hạn', tone: 'neutral' }

  const dueDate = new Date(value)
  if (Number.isNaN(dueDate.getTime())) {
    return { date: 'Chưa có hạn', detail: 'Chưa có hạn', tone: 'neutral' }
  }

  const dayDifference = Math.round(
    (getLocalDayTimestamp(dueDate) - getLocalDayTimestamp(now)) / DAY_MS,
  )
  const dateLabel = dueDate.toLocaleDateString('vi-VN')

  if (dayDifference < 0) {
    return {
      date: dateLabel,
      detail: `Quá hạn ${Math.abs(dayDifference)} ngày`,
      tone: 'danger',
    }
  }
  if (dayDifference === 0) {
    return { date: dateLabel, detail: 'Hôm nay', tone: 'danger' }
  }
  return {
    date: dateLabel,
    detail: `Còn ${dayDifference} ngày`,
    tone: dayDifference <= 3 ? 'warning' : 'neutral',
  }
}

function getInitials(name) {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  )
}

function formatSemesterLabel(roundName) {
  const semesterMatch = roundName.match(/(?:học kỳ|HK)\s*(\d+|hè)/i)
  if (!semesterMatch) {
    return roundName.replace(/^\s*đồ án\s*/i, '').trim()
  }

  const yearMatch = roundName.match(/\b(?:năm\s*)?(\d{4})\b/i)
  return `Học kỳ ${semesterMatch[1]}${yearMatch ? ` • Năm ${yearMatch[1]}` : ''}`
}

function DashboardPage() {
  const { user, role } = useAuth()
  const [teams, setTeams] = useState([])
  const [featuredTeam, setFeaturedTeam] = useState(null)
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [topics, setTopics] = useState([])
  const [semesters, setSemesters] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const isStudent = isStudentRole(role)
  const isLecturer = role === 'LECTURER'
  const isAdmin = role === 'ADMIN'
  const isTrainingManager = role === 'TRAINING_MANAGER'
  const isProjectRole = isStudent || isLecturer
  const isManagementRole = isAdmin || isTrainingManager

  useEffect(() => {
    let active = true
    async function loadDashboard() {
      setIsLoading(true)
      setError('')
      try {
        if (isProjectRole) {
          const teamList = await teamApi.listTeams(
            isLecturer ? { scope: 'assigned' } : undefined,
          )
          const [taskLists, teamDetails] = await Promise.all([
            Promise.all(
              teamList.map((team) => taskApi.listTasks({ groupId: team.id })),
            ),
            teamList[0]
              ? teamApi.getTeam(teamList[0].id).catch((detailError) => {
                  if (active) {
                    setError(
                      `Không thể tải thành viên nhóm: ${detailError.message || 'Đã xảy ra lỗi.'}`,
                    )
                  }
                  return teamList[0]
                })
              : Promise.resolve(null),
          ])
          if (active) {
            setTeams(teamList)
            setFeaturedTeam(teamDetails || teamList[0] || null)
            setTasks(taskLists.flat())
          }
        } else if (isManagementRole) {
          const [topicList, semesterList, userList] = await Promise.all([
            topicApi.listTopics(),
            semesterApi.listSemesters(),
            isAdmin ? usersApi.listUsers() : Promise.resolve([]),
          ])
          if (active) {
            setTopics(topicList)
            setSemesters(semesterList)
            setUsers(userList)
          }
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message || 'Không thể tải dữ liệu tổng quan.')
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [isAdmin, isLecturer, isManagementRole, isProjectRole])

  const openTasks = useMemo(
    () => tasks.filter((task) => openTaskStatuses.includes(task.status)),
    [tasks],
  )
  const nextTask = useMemo(
    () =>
      openTasks
        .filter((task) => task.dueAt)
        .toSorted((left, right) => new Date(left.dueAt) - new Date(right.dueAt))[0],
    [openTasks],
  )
  const deadline = formatDeadline(nextTask?.dueAt)
  const featuredTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.groupId === featuredTeam?.id && task.status !== 'cancelled',
      ),
    [featuredTeam, tasks],
  )
  const completedFeaturedTasks = featuredTasks.filter(
    (task) => task.status === 'completed',
  ).length
  const taskProgress = featuredTasks.length
    ? Math.round((completedFeaturedTasks / featuredTasks.length) * 100)
    : 0
  const activeMembers =
    featuredTeam?.members?.filter((member) => member.status === 'active') || []
  const openTopics = topics.filter((topic) => topic.status === 'open')
  const activeRounds = semesters.filter((semester) =>
    activeRoundStatuses.includes(semester.status),
  )
  const workspace = isAdmin
    ? {
        eyebrow: 'Quản trị hệ thống',
        title: 'Trung tâm quản trị',
        description: 'Quản lý tài khoản và tra cứu dữ liệu đồ án toàn hệ thống.',
      }
    : isTrainingManager
      ? {
          eyebrow: 'Điều phối đồ án',
          title: 'Không gian điều phối',
          description: 'Theo dõi đề tài, đợt đồ án và các nghiệp vụ cần điều phối.',
        }
      : isLecturer
        ? {
            eyebrow: 'Đồ án được phân công',
            title: teams[0]?.groupName || 'Nhóm đang hướng dẫn',
            description:
              teams[0]?.description ||
              'Theo dõi nhóm, nhiệm vụ và tiến độ trong phạm vi được phân công.',
          }
        : {
            eyebrow: 'Không gian làm việc',
            title: teams[0]?.groupName || 'Chưa có nhóm đồ án',
            description:
              teams[0]?.description ||
              'Khi nhóm đồ án được tạo hoặc phân công, thông tin sẽ hiển thị tại đây.',
          }
  const workspaceAction = isAdmin
    ? { to: '/users', label: 'Quản lý tài khoản' }
    : isTrainingManager
      ? { to: '/semesters', label: 'Điều phối đợt đồ án' }
      : featuredTeam
          ? { to: '/tasks', label: 'Vào làm việc' }
          : { to: '/teams', label: 'Khám phá nhóm' }

  return (
    <section className="dashboard-page">
      <header className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <p className="dashboard-eyebrow">TỔNG QUAN</p>
          <h1 className="dashboard-greeting">
            <span>Xin chào,</span>{' '}
            <strong>{user?.fullName || 'bạn'}</strong>
            <span className="greeting-wave" aria-hidden="true">👋</span>
          </h1>
          <p className="dashboard-intro">
            {isProjectRole
              ? 'Theo dõi tiến độ, nhiệm vụ và hạn nộp đồ án của bạn.'
              : workspace.description}
          </p>
        </div>
        <span className="dashboard-context">
          <span className="dashboard-context-dot" aria-hidden="true" />
          {isLoading
            ? 'Đang tải dữ liệu'
            : isProjectRole && featuredTeam?.roundName
              ? formatSemesterLabel(featuredTeam.roundName)
              : workspace.eyebrow}
        </span>
      </header>
      {error && <p className="alert-error" role="alert">{error}</p>}

      {isProjectRole ? (
        <div className="stats-grid">
          <StatCard
            label={isLecturer ? 'Nhóm được phân công' : 'Nhóm đồ án'}
            value={isLoading ? '…' : teams.length}
            detail={isLecturer ? 'Nhóm bạn đang hướng dẫn' : 'Nhóm bạn có thể truy cập'}
            to="/teams"
          />
          <StatCard
            label="Nhiệm vụ đang mở"
            value={isLoading ? '…' : openTasks.length}
            detail={isLecturer ? 'Trong các nhóm được phân công' : 'Chưa làm hoặc đang thực hiện'}
            to="/tasks"
          />
          <StatCard
            label="Hạn gần nhất"
            value={isLoading ? '…' : deadline.date}
            detail={
              isLoading
                ? 'Đang tải hạn nhiệm vụ'
                : nextTask?.title
                  ? nextTask.title
                  : deadline.detail
            }
            detailBadge={isLoading || !nextTask?.title ? undefined : deadline.detail}
            detailTone={isLoading ? 'neutral' : deadline.tone}
            to={
              nextTask
                ? `/tasks?groupId=${encodeURIComponent(nextTask.groupId)}&taskId=${encodeURIComponent(nextTask.id)}`
                : '/tasks'
            }
          />
        </div>
      ) : (
        <div className={`stats-grid${isAdmin ? ' dashboard-stats-grid--four' : ''}`}>
          {isAdmin && (
            <StatCard
              label="Tài khoản"
              value={isLoading ? '…' : users.length}
              detail="Tổng số tài khoản trong hệ thống"
              to="/users"
            />
          )}
          <StatCard
            label="Đề tài đang mở"
            value={isLoading ? '…' : openTopics.length}
            detail="Đề tài hiện nhận đăng ký"
            to="/topics"
          />
          <StatCard
            label="Đợt đồ án đang hoạt động"
            value={isLoading ? '…' : activeRounds.length}
            detail="Đang mở hoặc đang diễn ra"
            to="/semesters"
          />
          <StatCard
            label="Tổng số đề tài"
            value={isLoading ? '…' : topics.length}
            detail="Đề tài có thể tra cứu"
            to="/topics"
          />
        </div>
      )}

      <section className="workspace-panel dashboard-workspace">
        {isLoading ? (
          <p className="workspace-loading" role="status">Đang tải không gian làm việc…</p>
        ) : isProjectRole && featuredTeam ? (
          <>
            <div className="workspace-main">
              <div className="workspace-kicker">
                <span className="workspace-kicker-mark" aria-hidden="true">EP</span>
                <span>{workspace.eyebrow}</span>
              </div>
              <h2>{featuredTeam.groupName || workspace.title}</h2>
              <p className="workspace-description">
                {featuredTeam.description || workspace.description}
              </p>
              <div className="workspace-meta">
                <span className="workspace-meta-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m6-9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm6-6.8a3.5 3.5 0 0 1 0 6.6M20 20v-1.5a3.5 3.5 0 0 0-2.7-3.4" />
                  </svg>
                </span>
                <span>{featuredTeam.activeMemberCount} thành viên</span>
                {featuredTeam.roundName && (
                  <>
                    <span className="workspace-meta-separator" aria-hidden="true" />
                    <span>{featuredTeam.roundName}</span>
                  </>
                )}
              </div>
              <Link className="workspace-action" to={workspaceAction.to}>
                {workspaceAction.label}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <aside className="workspace-progress" aria-label="Tiến độ nhóm">
              <div className="workspace-progress-heading">
                <span>Tiến độ nhiệm vụ</span>
                <strong>{featuredTasks.length ? `${taskProgress}%` : '—'}</strong>
              </div>
              <div
                className="workspace-progress-track"
                role="progressbar"
                aria-label="Tỷ lệ nhiệm vụ hoàn thành"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={taskProgress}
              >
                <span style={{ width: `${taskProgress}%` }} />
              </div>
              <p className="workspace-progress-caption">
                {featuredTasks.length
                  ? `${completedFeaturedTasks} / ${featuredTasks.length} nhiệm vụ hoàn thành`
                  : 'Chưa có nhiệm vụ trong nhóm'}
              </p>
              <div className="workspace-members">
                <div className="workspace-avatars" aria-label="Thành viên nhóm">
                  {activeMembers.slice(0, 4).map((member, index) => (
                    <span
                      className={`workspace-avatar workspace-avatar--${index % 4}`}
                      key={member.id}
                      title={member.fullName}
                      aria-label={member.fullName}
                    >
                      {getInitials(member.fullName)}
                    </span>
                  ))}
                  {activeMembers.length > 4 && (
                    <span className="workspace-avatar workspace-avatar--more">
                      +{activeMembers.length - 4}
                    </span>
                  )}
                </div>
                <span>Thành viên nhóm</span>
              </div>
            </aside>
          </>
        ) : isProjectRole ? (
          <div className="workspace-empty">
            <span className="workspace-empty-icon" aria-hidden="true">✦</span>
            <div>
              <p className="workspace-kicker">{workspace.eyebrow}</p>
              <h2>{workspace.title}</h2>
              <p className="workspace-description">{workspace.description}</p>
            </div>
            <Link className="workspace-action" to={workspaceAction.to}>
              {workspaceAction.label}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : (
          <div className="workspace-management">
            <div className="workspace-management-copy">
              <div className="workspace-kicker">
                <span className="workspace-kicker-mark" aria-hidden="true">EP</span>
                <span>{workspace.eyebrow}</span>
              </div>
              <h2>{workspace.title}</h2>
              <p className="workspace-description">{workspace.description}</p>
              <Link className="workspace-action" to={workspaceAction.to}>
                {workspaceAction.label}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="workspace-management-summary">
              <span className="workspace-summary-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 19V5m0 14h16M8 15l3-4 3 2 5-6" />
                  <path d="M16 7h3v3" />
                </svg>
              </span>
              <strong>{isAdmin ? users.length : activeRounds.length}</strong>
              <span>{isAdmin ? 'tài khoản trong hệ thống' : 'đợt đồ án đang hoạt động'}</span>
            </div>
          </div>
        )}
      </section>
    </section>
  )
}

export default DashboardPage
