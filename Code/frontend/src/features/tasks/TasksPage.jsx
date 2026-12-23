import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeading from '../../components/PageHeading.jsx'
import teamApi from '../../api/teamApi.js'
import taskApi from '../../api/taskApi.js'
import {
  getTaskStatusLabel,
  isTaskOverdue,
} from './taskStatus.js'
import { useAuth } from '../../contexts/useAuth.js'
import { isStudentRole } from '../../utils/roles.js'
import TaskEditForm from './TaskEditForm.jsx'

const taskStatuses = ['todo', 'in_progress', 'completed', 'cancelled']

function formatDate(value) {
  if (!value) {
    return 'Chưa đặt hạn'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Ngày không hợp lệ'
    : date.toLocaleString('vi-VN')
}

function formatCompletedAt(task) {
  if (task.status !== 'completed') {
    return null
  }
  if (!task.completedAt) {
    return 'Thời gian hoàn thành: Chưa có dữ liệu'
  }

  const date = new Date(task.completedAt)
  return Number.isNaN(date.getTime())
    ? 'Thời gian hoàn thành: Ngày không hợp lệ'
    : `Hoàn thành lúc: ${date.toLocaleString('vi-VN')}`
}

function TasksPage() {
  const { user, role } = useAuth()
  const [searchParams] = useSearchParams()
  const requestedGroupId = searchParams.get('groupId')
  const requestedTaskId = searchParams.get('taskId')
  const [teams, setTeams] = useState([])
  const [teamId, setTeamId] = useState('')
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [members, setMembers] = useState([])
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueAt, setDueAt] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [updatingTaskId, setUpdatingTaskId] = useState(null)
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    teamApi
      .listTeams(role === 'LECTURER' ? { scope: 'assigned' } : undefined)
      .then((result) => {
        if (active) {
          setTeams(result)
          const requestedTeam = result.find(
            (team) => String(team.id) === requestedGroupId,
          )
          setTeamId(
            requestedTeam
              ? String(requestedTeam.id)
              : result[0]
                ? String(result[0].id)
                : '',
          )
          if (!result.length) {
            setIsLoading(false)
          }
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Không thể tải danh sách nhóm.')
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [requestedGroupId, role])

  useEffect(() => {
    if (!teamId) {
      return undefined
    }

    let active = true
    Promise.all([
      taskApi.listTasks({ groupId: Number(teamId) }),
      teamApi.getTeam(teamId),
    ])
      .then(([taskList, team]) => {
        if (active) {
          setTasks(taskList)
          setMembers(team.members || [])
          setSelectedTeam(team)
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Không thể tải nhiệm vụ.')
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
  }, [teamId])

  useEffect(() => {
    if (!requestedTaskId) {
      return
    }

    const targetTask = tasks.find(
      (task) => String(task.id) === requestedTaskId,
    )
    if (!targetTask) {
      return
    }

    const taskCard = document.getElementById(`task-${targetTask.id}`)
    taskCard?.focus({ preventScroll: true })
    taskCard?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [requestedTaskId, tasks])

  const canManageTasks =
    isStudentRole(role) && selectedTeam?.leaderUserId === user?.id
  const canCreateTasks = canManageTasks || role === 'LECTURER'
  const canDeleteTasks = role === 'TRAINING_MANAGER'

  function canUpdateTaskStatus(task) {
    return (
      canManageTasks ||
      (isStudentRole(role) && Number(task.assignedTo) === Number(user?.id))
    )
  }

  async function handleCreateTask(event) {
    event.preventDefault()
    if (!teamId || !title.trim()) {
      setError('Chọn nhóm và nhập tên nhiệm vụ.')
      return
    }

    setIsSaving(true)
    setError('')
    try {
      await taskApi.createTask({
        groupId: Number(teamId),
        title: title.trim(),
        description: description.trim() || null,
        dueAt: dueAt || null,
        assignedTo: assignedTo ? Number(assignedTo) : null,
      })
      const updatedTasks = await taskApi.listTasks({
        groupId: Number(teamId),
      })
      setTasks(updatedTasks)
      setTitle('')
      setDescription('')
      setDueAt('')
      setAssignedTo('')
    } catch (saveError) {
      setError(saveError.message || 'Không thể tạo nhiệm vụ.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleStatusChange(taskId, status) {
    setError('')
    setUpdatingTaskId(taskId)
    try {
      await taskApi.updateTaskStatus(taskId, status)
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                status,
                completedAt: status === 'completed'
                  ? new Date().toISOString()
                  : null,
              }
            : task,
        ),
      )
    } catch (updateError) {
      setError(updateError.message || 'Không thể cập nhật trạng thái.')
    } finally {
      setUpdatingTaskId(null)
    }
  }

  async function handleTaskSaved() {
    setTasks(await taskApi.listTasks({ groupId: Number(teamId) }))
    setEditingTaskId(null)
  }

  async function handleDeleteTask(taskId) {
    setError('')
    try {
      await taskApi.deleteTask(taskId)
      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      )
    } catch (deleteError) {
      setError(deleteError.message || 'Không thể xóa nhiệm vụ.')
    }
  }

  return (
    <section className="dashboard-page">
      <PageHeading
        title="Nhiệm vụ"
        description="Tạo nhiệm vụ, giao thành viên và cập nhật tiến độ thực hiện."
        status={isLoading ? 'Đang tải' : `${tasks.length} nhiệm vụ`}
      />
      {error && <p className="alert-error" role="alert">{error}</p>}
      {teams.length > 0 && (
        <label className="field-control">
          Nhóm
          <select
            value={teamId}
            onChange={(event) => {
              setIsLoading(true)
              setError('')
              setSelectedTeam(null)
              setEditingTaskId(null)
              setTeamId(event.target.value)
            }}
          >
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.groupName}
              </option>
            ))}
          </select>
        </label>
      )}
      {!isLoading && !teamId && (
        <section className="workspace-panel">Chưa có nhóm để quản lý nhiệm vụ.</section>
      )}
      {teamId && (
        <>
          {canCreateTasks && (
          <form className="workspace-panel data-form" onSubmit={handleCreateTask}>
            <h2>Tạo nhiệm vụ</h2>
            <label className="field-control">
              Tên nhiệm vụ
              <input
                onChange={(event) => setTitle(event.target.value)}
                required
                value={title}
              />
            </label>
            <label className="field-control">
              Mô tả
              <textarea
                onChange={(event) => setDescription(event.target.value)}
                rows="3"
                value={description}
              />
            </label>
            <div className="form-grid">
              <label className="field-control">
                Hạn hoàn thành
                <input
                  onChange={(event) => setDueAt(event.target.value)}
                  type="datetime-local"
                  value={dueAt}
                />
              </label>
              <label className="field-control">
                Giao cho
                <select
                  onChange={(event) => setAssignedTo(event.target.value)}
                  value={assignedTo}
                >
                  <option value="">Chưa phân công</option>
                  {members.map((member) => (
                    <option key={member.userId} value={member.userId}>
                      {member.fullName}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button disabled={isSaving || isLoading} type="submit">
              {isSaving ? 'Đang lưu...' : 'Tạo nhiệm vụ'}
            </button>
          </form>
          )}

          <section className="task-list" aria-label="Danh sách nhiệm vụ">
            {isLoading ? (
              <p role="status">Đang tải nhiệm vụ...</p>
            ) : tasks.length ? (
              tasks.map((task) => (
                <article
                  className={`workspace-panel task-card${String(task.id) === requestedTaskId ? ' task-card--focused' : ''}`}
                  id={`task-${task.id}`}
                  key={task.id}
                  tabIndex={String(task.id) === requestedTaskId ? -1 : undefined}
                >
                  <div className="task-card-heading">
                    <div>
                      <p className="eyebrow">
                        {task.priority === 'high'
                          ? 'Ưu tiên cao'
                          : task.priority === 'low'
                            ? 'Ưu tiên thấp'
                            : 'Ưu tiên thường'}
                      </p>
                      <h2>{task.title}</h2>
                    </div>
                    {isStudentRole(role) &&
                    canUpdateTaskStatus(task) &&
                    !['completed', 'cancelled'].includes(task.status) ? (
                      <button
                        aria-label={`Đánh dấu nhiệm vụ ${task.title} hoàn thành`}
                        disabled={updatingTaskId === task.id}
                        onClick={() => handleStatusChange(task.id, 'completed')}
                        type="button"
                      >
                        {updatingTaskId === task.id ? 'Đang cập nhật...' : 'Hoàn thành'}
                      </button>
                    ) : canUpdateTaskStatus(task) &&
                      task.status !== 'cancelled' &&
                      !isStudentRole(role) ? (
                      <select
                        aria-label={`Trạng thái ${task.title}`}
                        disabled={updatingTaskId === task.id}
                        onChange={(event) =>
                          handleStatusChange(task.id, event.target.value)
                        }
                        value={task.status}
                      >
                        {taskStatuses.map((status) => (
                          <option key={status} value={status}>
                            {getTaskStatusLabel(status)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="status-chip">
                        {getTaskStatusLabel(task.status)}
                      </span>
                    )}
                  </div>
                  {task.description && <p className="muted">{task.description}</p>}
                  <div className="task-meta">
                    <span>Phụ trách: {members.find((member) => member.userId === task.assignedTo)?.fullName || task.assigneeName || 'Chưa phân công'}</span>
                    <span className={isTaskOverdue(task) ? 'task-overdue' : ''}>
                      Hạn: {formatDate(task.dueAt)}
                      {isTaskOverdue(task) ? ' · Quá hạn' : ''}
                    </span>
                    {task.status === 'completed' && (
                      <span>{formatCompletedAt(task)}</span>
                    )}
                    {canCreateTasks && task.status !== 'cancelled' && editingTaskId !== task.id && (
                      <button
                        className="button-secondary"
                        onClick={() => setEditingTaskId(task.id)}
                        type="button"
                      >
                        Sửa
                      </button>
                    )}
                    {canDeleteTasks && <button
                      className="button-secondary"
                      onClick={() => handleDeleteTask(task.id)}
                      type="button"
                    >
                      Xóa
                    </button>}
                  </div>
                  {editingTaskId === task.id && (
                    <TaskEditForm
                      members={members}
                      onCancel={() => setEditingTaskId(null)}
                      onSaved={handleTaskSaved}
                      task={task}
                    />
                  )}
                </article>
              ))
            ) : (
              <section className="workspace-panel">Nhóm chưa có nhiệm vụ.</section>
            )}
          </section>
        </>
      )}
    </section>
  )
}

export default TasksPage
