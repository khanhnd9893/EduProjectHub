import { useEffect, useState } from 'react'
import teamApi from '../../api/teamApi.js'

function LecturerAssignmentPanel({ teams }) {
  const [lecturers, setLecturers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let isCurrent = true

    teamApi
      .listLecturerAssignments()
      .then((result) => {
        if (isCurrent) {
          setLecturers(result)
        }
      })
      .catch((loadError) => {
        if (isCurrent) {
          setError(loadError.message || 'Không thể tải danh sách phân công.')
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [])

  async function handleRandomAssignment() {
    if (!window.confirm('Phân công lại ngẫu nhiên giảng viên cho tất cả nhóm chưa giải tán?')) {
      return
    }

    setError('')
    setSuccess('')
    setIsSaving(true)
    try {
      setLecturers(await teamApi.assignLecturersRandomly())
      setSuccess('Đã phân công ngẫu nhiên giảng viên cho các nhóm.')
    } catch (assignmentError) {
      setError(assignmentError.message || 'Không thể phân công giảng viên.')
    } finally {
      setIsSaving(false)
    }
  }

  const assignableTeams = teams.filter((team) => team.status !== 'dissolved')
  const assignedGroupCount = lecturers.reduce(
    (total, lecturer) => total + lecturer.groupIds.length,
    0,
  )

  if (isLoading) {
    return (
      <section className="workspace-panel" aria-label="Phân công giảng viên">
        <p className="teams-message" role="status">
          Đang tải danh sách giảng viên...
        </p>
      </section>
    )
  }

  return (
    <section className="workspace-panel" aria-label="Phân công giảng viên">
      <div className="data-form">
        <h2>Phân công giảng viên</h2>
        {error && <p className="alert-error" role="alert">{error}</p>}
        {success && <p className="success-message" role="status">{success}</p>}
        <p className="muted">
          Hệ thống phân công ngẫu nhiên, cân bằng số nhóm và giới hạn tối đa 3 nhóm cho mỗi giảng viên đang hoạt động.
          Thao tác sẽ thay thế phân công hiện tại.
        </p>
        <button
          disabled={isSaving || lecturers.length === 0 || assignableTeams.length === 0}
          onClick={handleRandomAssignment}
          type="button"
        >
          {isSaving ? 'Đang phân công...' : 'Phân công ngẫu nhiên'}
        </button>
        {lecturers.length === 0 ? (
          <p className="muted">Chưa có giảng viên đang hoạt động để phân công.</p>
        ) : assignableTeams.length === 0 ? (
          <p className="muted">Chưa có nhóm để phân công.</p>
        ) : (
          <ul className="notification-list">
            {lecturers.map((lecturer) => {
              const assignedTeams = assignableTeams.filter((team) =>
                lecturer.groupIds.includes(team.id),
              )
              return (
                <li key={lecturer.id}>
                  <div>
                    <strong>{lecturer.fullName}</strong>
                    {lecturer.department && <p className="muted">{lecturer.department}</p>}
                    <p className="muted">
                      {assignedTeams.length
                        ? assignedTeams.map((team) => team.groupName).join(', ')
                        : 'Chưa được phân công nhóm'}
                    </p>
                  </div>
                  <span className="status-chip">{assignedTeams.length}/3 nhóm</span>
                </li>
              )
            })}
          </ul>
        )}
        {assignableTeams.length > 0 && (
          <p className="muted">
            Đã phân công {assignedGroupCount} / {assignableTeams.length} nhóm.
          </p>
        )}
      </div>
    </section>
  )
}

export default LecturerAssignmentPanel
