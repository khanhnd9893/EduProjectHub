import { useEffect, useState } from 'react'
import teamApi from '../../api/teamApi.js'

const assignableGroupStatuses = {
  forming: 'Mới tạo',
  active: 'Đang hoạt động',
  completed: 'Đã hoàn thành',
}

function LecturerAssignmentPanel({ teams }) {
  const assignableTeams = teams.filter((team) => team.status !== 'dissolved')
  const assignableGroupIdSet = new Set(assignableTeams.map((team) => team.id))
  const [lecturers, setLecturers] = useState([])
  const [selectedLecturerId, setSelectedLecturerId] = useState('')
  const [selectedGroupIds, setSelectedGroupIds] = useState([])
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
          setSelectedLecturerId(result[0]?.id?.toString() || '')
          setSelectedGroupIds(result[0]?.groupIds || [])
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

  const visibleSelectedGroupIds = selectedGroupIds.filter((groupId) =>
    assignableGroupIdSet.has(groupId),
  )

  function handleLecturerChange(event) {
    const lecturerId = event.target.value
    const lecturer = lecturers.find((entry) => entry.id === Number(lecturerId))
    setSelectedLecturerId(lecturerId)
    setSelectedGroupIds(
      (lecturer?.groupIds || []).filter((groupId) =>
        assignableGroupIdSet.has(groupId),
      ),
    )
    setError('')
    setSuccess('')
  }

  function handleGroupChange(groupId, checked) {
    setSelectedGroupIds((currentIds) => {
      const validCurrentIds = currentIds.filter((currentId) =>
        assignableGroupIdSet.has(currentId),
      )
      return checked
        ? [...new Set([...validCurrentIds, groupId])]
        : validCurrentIds.filter((currentId) => currentId !== groupId)
    })
    setError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsSaving(true)
    try {
      const result = await teamApi.assignLecturer(
        Number(selectedLecturerId),
        visibleSelectedGroupIds,
      )
      setLecturers((current) =>
        current.map((lecturer) =>
          lecturer.id === result.lecturerId
            ? { ...lecturer, groupIds: result.groupIds }
            : lecturer,
        ),
      )
      setSuccess('Đã cập nhật phân công giảng viên.')
    } catch (saveError) {
      setError(saveError.message || 'Không thể cập nhật phân công giảng viên.')
    } finally {
      setIsSaving(false)
    }
  }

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
      <form className="data-form" onSubmit={handleSubmit}>
        <h2>Phân công giảng viên</h2>
        {error && <p className="alert-error" role="alert">{error}</p>}
        {success && <p className="success-message" role="status">{success}</p>}
        {lecturers.length === 0 ? (
          <p className="muted">Chưa có giảng viên đang hoạt động để phân công.</p>
        ) : (
          <>
            <label className="field-control">
              Giảng viên
              <select
                onChange={handleLecturerChange}
                value={selectedLecturerId}
              >
                {lecturers.map((lecturer) => (
                  <option key={lecturer.id} value={lecturer.id}>
                    {lecturer.fullName}
                    {lecturer.department ? ` - ${lecturer.department}` : ''}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="lecturer-group-options">
              <legend>
                Nhóm được hướng dẫn ({visibleSelectedGroupIds.length} đã chọn; tối thiểu 2)
              </legend>
              {assignableTeams.length === 0 ? (
                <p className="muted">Chưa có nhóm đang hoạt động hoặc mới tạo để phân công.</p>
              ) : (
                assignableTeams.map((team) => (
                  <label className="lecturer-group-option" key={team.id}>
                    <input
                      checked={visibleSelectedGroupIds.includes(team.id)}
                      onChange={(event) => handleGroupChange(team.id, event.target.checked)}
                      type="checkbox"
                    />
                    <span>
                      <strong>{team.groupCode || `Nhóm ${team.id}`} - {team.groupName}</strong>
                      <span className="muted">
                        {team.roundName || `Đợt đồ án ${team.projectRoundId}`}
                        {assignableGroupStatuses[team.status] ? ` · ${assignableGroupStatuses[team.status]}` : ''}
                      </span>
                    </span>
                  </label>
                ))
              )}
            </fieldset>
            <p className="muted">
              Lưu sẽ thay thế toàn bộ danh sách nhóm hiện được giao cho giảng viên này.
            </p>
            <button
              disabled={isSaving || visibleSelectedGroupIds.length < 2}
              type="submit"
            >
              {isSaving ? 'Đang lưu...' : 'Lưu phân công'}
            </button>
          </>
        )}
      </form>
    </section>
  )
}

export default LecturerAssignmentPanel
