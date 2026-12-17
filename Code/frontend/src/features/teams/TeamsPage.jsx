import { useEffect, useMemo, useState } from 'react'
import PageHeading from '../../components/PageHeading.jsx'
import teamApi from '../../api/teamApi.js'
import semesterApi from '../../api/semesterApi.js'
import { useAuth } from '../../contexts/useAuth.js'
import { canViewAllGroups, isStudentRole } from '../../utils/roles.js'
import InviteMemberForm from './InviteMemberForm.jsx'
import JoinRequestsPanel from './JoinRequestsPanel.jsx'
import LecturerAssignmentPanel from './LecturerAssignmentPanel.jsx'
import JoinByCodePanel from './JoinByCodePanel.jsx'
import MyInvitationsPanel from './MyInvitationsPanel.jsx'

const groupStatuses = {
  forming: 'Mới tạo (Đang thành lập)',
  active: 'Đã tạo nhóm',
  completed: 'Đã hoàn thành',
  dissolved: 'Đã xóa (Đã giải tán)',
}

const statusFilters = [
  { key: 'all', label: 'Tất cả' },
  { key: 'forming', label: 'Nhóm mới tạo' },
  { key: 'active', label: 'Đã tạo nhóm' },
  { key: 'dissolved', label: 'Nhóm đã xóa' },
  { key: 'completed', label: 'Đã hoàn thành' },
]

function formatDateTime(value) {
  if (!value) {
    return 'Chưa có thông tin'
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Chưa có thông tin'
    : date.toLocaleString('vi-VN')
}

function getGroupRegistrationDeadline(createdAt) {
  if (!createdAt) {
    return null
  }
  const dateValue = createdAt.includes('T')
    ? createdAt
    : createdAt.replace(' ', 'T')
  const createdDate = new Date(dateValue)
  if (Number.isNaN(createdDate.getTime())) {
    return null
  }
  return new Date(createdDate.getTime() + 2 * 24 * 60 * 60 * 1000)
}

function isDateClosed(endDate) {
  if (!endDate) {
    return false
  }
  const today = new Date()
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')
  return endDate <= todayKey
}

function formatPerson(name, studentCode) {
  if (!name) {
    return 'Chưa có thông tin'
  }
  return studentCode ? `${name} (${studentCode})` : name
}

function TeamsPage() {
  const { user, role, refreshCurrentUser } = useAuth()
  const [teams, setTeams] = useState([])
  const [selectedTeamId, setSelectedTeamId] = useState(null)
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoadingTeams, setIsLoadingTeams] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [showJoinByCode, setShowJoinByCode] = useState(false)
  const [groupCode, setGroupCode] = useState('')
  const [groupName, setGroupName] = useState('')
  const [description, setDescription] = useState('')
  const [projectRounds, setProjectRounds] = useState([])
  const [selectedRoundId, setSelectedRoundId] = useState('')
  const [isLoadingRounds, setIsLoadingRounds] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [error, setError] = useState('')
  const canMonitorGroups = canViewAllGroups(role)

  async function refreshTeams() {
    const result = await teamApi.listTeams()
    setTeams(result)
    return result
  }

  useEffect(() => {
    let isCurrent = true

    async function loadTeams() {
      setIsLoadingTeams(true)
      setError('')
      try {
        const result = await teamApi.listTeams()
        if (isCurrent) {
          setTeams(result)
          setSelectedTeamId((currentId) =>
            result.some((team) => team.id === currentId)
              ? currentId
              : (result[0]?.id ?? null),
          )
        }
      } catch (loadError) {
        if (isCurrent) {
          setError(loadError.message || 'Không thể tải danh sách nhóm.')
        }
      } finally {
        if (isCurrent) {
          setIsLoadingTeams(false)
        }
      }
    }

    loadTeams()
    return () => {
      isCurrent = false
    }
  }, [])

  useEffect(() => {
    if (!isStudentRole(role)) {
      return undefined
    }

    let isCurrent = true

    async function loadProjectRounds() {
      setIsLoadingRounds(true)
      try {
        const rounds = await semesterApi.listSemesters()
        const availableRounds = rounds.filter((round) =>
          ['open', 'in_progress'].includes(round.status),
        )
        if (isCurrent) {
          setProjectRounds(availableRounds)
          setSelectedRoundId((currentId) =>
            availableRounds.some((round) => String(round.id) === currentId)
              ? currentId
              : String(availableRounds[0]?.id ?? ''),
          )
        }
      } catch (loadError) {
        if (isCurrent) {
          setError(loadError.message || 'Không thể tải danh sách đợt đồ án.')
        }
      } finally {
        if (isCurrent) {
          setIsLoadingRounds(false)
        }
      }
    }

    loadProjectRounds()
    return () => {
      isCurrent = false
    }
  }, [role])


  const statusCounts = useMemo(() => {
    const counts = {
      all: teams.length,
      forming: 0,
      active: 0,
      dissolved: 0,
      completed: 0,
    }
    teams.forEach((team) => {
      if (Object.hasOwn(counts, team.status)) {
        counts[team.status] += 1
      }
    })
    return counts
  }, [teams])

  const filteredTeams = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    return teams.filter((team) => {
      if (statusFilter !== 'all' && team.status !== statusFilter) {
        return false
      }
      if (!keyword) {
        return true
      }
      const haystack = [
        team.groupName,
        team.groupCode,
        team.leaderName,
        team.leaderStudentCode,
        team.creatorName,
        team.creatorStudentCode,
        team.roundName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(keyword)
    })
  }, [searchQuery, statusFilter, teams])

  const activeTeamId = filteredTeams.some((team) => team.id === selectedTeamId)
    ? selectedTeamId
    : (filteredTeams[0]?.id ?? null)

  useEffect(() => {
    if (activeTeamId === null) {
      return undefined
    }

    let isCurrent = true
    teamApi
      .getTeam(activeTeamId)
      .then((team) => {
        if (isCurrent) {
          setSelectedTeam(team)
        }
      })
      .catch((loadError) => {
        if (isCurrent) {
          setError(loadError.message || 'Không thể tải thông tin nhóm.')
        }
      })

    return () => {
      isCurrent = false
    }
  }, [activeTeamId])

  const selectedLeader =
    selectedTeam?.members?.find((member) => member.memberRole === 'leader')
      ?.fullName || selectedTeam?.leaderName
  const canManageSelectedTeam =
    isStudentRole(role) && selectedTeam?.leaderUserId === user?.id
  const groupRegistrationDeadline = getGroupRegistrationDeadline(
    selectedTeam?.createdAt,
  )
  const groupRegistrationDeadlineTimestamp =
    groupRegistrationDeadline?.getTime() ?? null
  useEffect(() => {
    if (groupRegistrationDeadlineTimestamp === null) {
      return undefined
    }
    const remainingMs = groupRegistrationDeadlineTimestamp - Date.now()
    const timeoutId = window.setTimeout(() => {
      setCurrentTime(Date.now())
      if (remainingMs > 0) {
        refreshTeams().catch(() => undefined)
        if (activeTeamId !== null) {
          teamApi
            .getTeam(activeTeamId)
            .then((team) => setSelectedTeam(team))
            .catch(() => undefined)
        }
      }
    }, Math.max(0, remainingMs))
    return () => window.clearTimeout(timeoutId)
  }, [activeTeamId, groupRegistrationDeadlineTimestamp])
  const isGroupRegistrationOpen =
    groupRegistrationDeadlineTimestamp !== null &&
    (currentTime === 0 || currentTime < groupRegistrationDeadlineTimestamp)
  const isSelectedTeamLoading =
    activeTeamId !== null && selectedTeam?.id !== activeTeamId && !error
  const showFilterToolbar =
    canMonitorGroups || teams.some((team) => team.status === 'dissolved')
  const hasActiveTeam = teams.some((team) =>
    ['forming', 'active'].includes(team.status),
  )
  const selectedProjectRound = projectRounds.find(
    (round) => String(round.id) === selectedRoundId,
  )
  const isSelectedRoundClosed = isDateClosed(selectedProjectRound?.endDate)

  async function handleCreateTeam(event) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      const team = await teamApi.createTeam({
        groupCode: groupCode.trim(),
        groupName: groupName.trim(),
        description: description.trim(),
        projectRoundId: Number(selectedRoundId),
      })
      await refreshTeams()
      setStatusFilter('all')
      setSelectedTeamId(team.id)
      setIsCreating(false)
      setGroupCode('')
      setGroupName('')
      setDescription('')
      refreshCurrentUser().catch(() => undefined)
    } catch (saveError) {
      setError(saveError.message || 'Không thể tạo nhóm.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleRemoveMember(userId) {
    setError('')
    try {
      await teamApi.removeMember(activeTeamId, userId)
      const updatedTeam = await teamApi.getTeam(activeTeamId)
      setSelectedTeam(updatedTeam)
      await refreshTeams()
    } catch (removeError) {
      setError(removeError.message || 'Không thể xóa thành viên.')
    }
  }

  async function handleLeaveGroup() {
    if (!window.confirm('Bạn có chắc chắn muốn rời khỏi nhóm này?')) {
      return
    }
    setError('')
    try {
      await teamApi.leaveGroup(activeTeamId)
      const remainingTeams = await refreshTeams()
      setSelectedTeamId(remainingTeams[0]?.id ?? null)
      setSelectedTeam(null)
      await refreshCurrentUser()
    } catch (leaveError) {
      setError(leaveError.message || 'Không thể rời khỏi nhóm.')
    }
  }

  async function handleDissolveTeam() {
    if (!window.confirm('Xóa vĩnh viễn nhóm này khỏi cơ sở dữ liệu? Thành viên, lời mời, yêu cầu tham gia và dữ liệu liên quan đến nhóm cũng sẽ bị xóa. Thao tác này không thể hoàn tác.')) {
      return
    }
    setError('')
    try {
      await teamApi.dissolveTeam(activeTeamId)
      const remainingTeams = await refreshTeams()
      setSelectedTeamId(remainingTeams[0]?.id ?? null)
      setSelectedTeam(null)
      await refreshCurrentUser()
    } catch (dissolveError) {
      setError(dissolveError.message || 'Không thể xóa nhóm.')
    }
  }

  async function handleRequestApproved() {
    setSelectedTeam(await teamApi.getTeam(activeTeamId))
    await refreshTeams()
  }

  async function handleInvitationAccepted(groupId) {
    const [, joinedTeam] = await Promise.all([
      refreshTeams(),
      teamApi.getTeam(groupId),
    ])
    setSelectedTeam(joinedTeam)
    setSelectedTeamId(groupId)
  }

  return (
    <section className="dashboard-page">
      <PageHeading
        title="Nhóm đồ án"
        description={
          role === 'ADMIN'
            ? 'Theo dõi các nhóm mới tạo, đã tạo nhóm và nhóm đã xóa của sinh viên, trưởng nhóm.'
            : 'Danh sách nhóm và thông tin thành viên được tải từ API nhóm.'
        }
        status={isLoadingTeams ? 'Đang tải' : `${filteredTeams.length} nhóm`}
      />
      {isStudentRole(role) && (
        <div className="teams-action-bar">
          <button
            className="teams-create-toggle"
            onClick={() => setIsCreating((current) => !current)}
            type="button"
          >
            {isCreating ? 'Đóng biểu mẫu' : 'Tạo nhóm'}
          </button>
          {!isLoadingTeams && !hasActiveTeam && (
            <button
              aria-controls="join-existing-team-panel"
              aria-expanded={showJoinByCode}
              className="teams-create-toggle teams-create-toggle--secondary"
              onClick={() => setShowJoinByCode((current) => !current)}
              type="button"
            >
              {showJoinByCode
                ? 'Ẩn biểu mẫu tham gia nhóm'
                : 'Tham gia nhóm có sẵn'}
            </button>
          )}
        </div>
      )}
      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}
      {role === 'TRAINING_MANAGER' && (
        <LecturerAssignmentPanel teams={teams} />
      )}
      {isCreating && (
        <form className="workspace-panel data-form" onSubmit={handleCreateTeam}>
          <h2>Tạo nhóm đồ án</h2>
          <label className="field-control">
            Đợt đồ án
            <select
              onChange={(event) => setSelectedRoundId(event.target.value)}
              required
              value={selectedRoundId}
            >
              <option value="">
                {isLoadingRounds ? 'Đang tải đợt đồ án...' : 'Chọn đợt đồ án'}
              </option>
              {projectRounds.map((round) => (
                <option key={round.id} value={round.id}>
                  {round.roundName || round.roundCode}
                  {` — ${round.status === 'open' ? 'Đang mở' : 'Đang diễn ra'}`}
                  {round.roundCode ? ` (${round.roundCode})` : ''}
                </option>
              ))}
            </select>
            {isSelectedRoundClosed && (
              <span className="alert-error" role="alert">
                Đợt đồ án đã đến ngày đóng đăng ký. Không thể tạo nhóm trong đợt này.
              </span>
            )}
            {!isLoadingRounds && projectRounds.length === 0 && (
              <span className="muted">
                Hiện không có đợt đồ án đang mở hoặc đang diễn ra.
              </span>
            )}
          </label>
          <label className="field-control">
            Mã nhóm
            <input
              onChange={(event) => setGroupCode(event.target.value)}
              required
              value={groupCode}
            />
          </label>
          <label className="field-control">
            Tên nhóm
            <input
              onChange={(event) => setGroupName(event.target.value)}
              required
              value={groupName}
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
          <button
            disabled={
              isSaving ||
              isLoadingRounds ||
              !selectedProjectRound ||
              isSelectedRoundClosed
            }
            type="submit"
          >
            {isSaving ? 'Đang tạo...' : 'Tạo nhóm'}
          </button>
        </form>
      )}
      {isStudentRole(role) && (
        <MyInvitationsPanel onAccepted={handleInvitationAccepted} />
      )}
      {isStudentRole(role) &&
        !isLoadingTeams &&
        !hasActiveTeam &&
        showJoinByCode && (
          <div id="join-existing-team-panel">
            <JoinByCodePanel />
          </div>
        )}
      {!isLoadingTeams && showFilterToolbar && (
        <div className="teams-toolbar">
          <div className="teams-filters" role="group" aria-label="Lọc nhóm theo trạng thái">
            {statusFilters
              .filter((item) => item.key !== 'dissolved' || role === 'ADMIN')
              .filter(
                (item) =>
                  item.key === 'all' ||
                  canMonitorGroups ||
                  statusCounts[item.key] > 0,
              )
              .map((item) => (
                <button
                  className={`teams-filter-button${statusFilter === item.key ? ' is-active' : ''}`}
                  key={item.key}
                  onClick={() => {
                    setError('')
                    setShowInviteForm(false)
                    setStatusFilter(item.key)
                  }}
                  type="button"
                >
                  {item.label} ({statusCounts[item.key]})
                </button>
              ))}
          </div>
          {canMonitorGroups && (
            <label className="field-control teams-search">
              <span className="sr-only">Tìm nhóm theo tên, mã hoặc trưởng nhóm</span>
              <input
                aria-label="Tìm nhóm theo tên, mã hoặc trưởng nhóm"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Tìm mã nhóm, tên nhóm, sinh viên..."
                type="search"
                value={searchQuery}
              />
            </label>
          )}
        </div>
      )}
      {isLoadingTeams ? (
        <p className="teams-message" role="status">
          Đang tải danh sách nhóm...
        </p>
      ) : teams.length === 0 ? (
        <section className="workspace-panel teams-message">
          Chưa có nhóm nào để hiển thị.
        </section>
      ) : filteredTeams.length === 0 ? (
        <section className="workspace-panel teams-message">
          Không có nhóm nào phù hợp với bộ lọc hiện tại.
        </section>
      ) : (
        <div className="teams-layout">
          <section className="teams-list" aria-label="Danh sách nhóm">
            {filteredTeams.map((team) => (
              <button
                className={`team-option${team.id === activeTeamId ? ' is-selected' : ''}${team.status === 'dissolved' ? ' is-dissolved' : ''}`}
                key={team.id}
                onClick={() => {
                  setError('')
                  setShowInviteForm(false)
                  setSelectedTeamId(team.id)
                }}
                type="button"
              >
                <span className="team-option-heading">
                  <strong>{team.groupName}</strong>
                  <span
                    className={`status-chip status-chip--${team.status}`}
                  >
                    {groupStatuses[team.status] || team.status}
                  </span>
                </span>
                <span className="muted">
                  Mã nhóm: {team.groupCode || 'Chưa có'}
                </span>
                <span className="muted">
                  Trưởng nhóm: {formatPerson(team.leaderName, team.leaderStudentCode)}
                </span>
                <span className="muted">
                  {team.roundName || `Đợt đồ án ${team.projectRoundId}`}
                </span>
                <span className="muted team-option-meta">
                  {team.status === 'dissolved'
                    ? `Đã xóa: ${formatDateTime(team.dissolvedAt || team.updatedAt)}`
                    : `Ngày tạo: ${formatDateTime(team.createdAt)}`}
                </span>
              </button>
            ))}
          </section>

          <section className="workspace-panel team-details" aria-live="polite">
            {isSelectedTeamLoading ? (
              <p className="teams-message" role="status">
                Đang tải thông tin nhóm...
              </p>
            ) : selectedTeam?.id !== activeTeamId ? (
              <p className="teams-message" role="alert">
                Không thể tải thông tin nhóm. Vui lòng chọn lại nhóm.
              </p>
            ) : (
              <>
                <p className="eyebrow">{selectedTeam.groupCode}</p>
                <h2>{selectedTeam.groupName}</h2>
                <p className="muted">
                  {selectedTeam.description || 'Nhóm chưa có mô tả.'}
                </p>
                <dl className="team-metadata">
                  <div>
                    <dt>Trạng thái</dt>
                    <dd>
                      {groupStatuses[selectedTeam.status] ||
                        selectedTeam.status}
                    </dd>
                  </div>
                  <div>
                    <dt>Đợt đồ án</dt>
                    <dd>
                      {selectedTeam.roundName ||
                        `Đợt đồ án ${selectedTeam.projectRoundId}`}
                    </dd>
                  </div>
                  <div>
                    <dt>Trưởng nhóm</dt>
                    <dd>
                      {formatPerson(
                        selectedLeader,
                        selectedTeam.leaderStudentCode,
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Người tạo nhóm</dt>
                    <dd>
                      {formatPerson(
                        selectedTeam.creatorName || selectedLeader,
                        selectedTeam.creatorStudentCode,
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Ngày tạo</dt>
                    <dd>{formatDateTime(selectedTeam.createdAt)}</dd>
                  </div>
                  {canManageSelectedTeam &&
                    ['forming', 'active'].includes(selectedTeam.status) && (
                      <div>
                        <dt>Hạn đăng ký thành viên</dt>
                        <dd>
                          {formatDateTime(
                            groupRegistrationDeadline,
                          )}
                          <span className="muted">
                            {isGroupRegistrationOpen
                              ? 'Đang nhận đăng ký'
                              : 'Đã đóng đăng ký'}
                          </span>
                        </dd>
                      </div>
                    )}
                  {(selectedTeam.status === 'dissolved' ||
                    selectedTeam.dissolvedAt) && (
                    <div>
                      <dt>Ngày xóa</dt>
                      <dd>
                        {formatDateTime(
                          selectedTeam.dissolvedAt || selectedTeam.updatedAt,
                        )}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>Số thành viên</dt>
                    <dd>
                      {selectedTeam.status === 'dissolved'
                        ? `${selectedTeam.members?.length ?? selectedTeam.totalMemberCount ?? 0} (trước khi xóa)`
                        : (selectedTeam.members?.length ?? 0)}
                    </dd>
                  </div>
                </dl>
                {canManageSelectedTeam &&
                  ['forming', 'active'].includes(selectedTeam.status) && (
                    <button
                      className="button-secondary"
                      onClick={handleDissolveTeam}
                      type="button"
                    >
                      Xóa nhóm
                    </button>
                  )}
                <h3>
                  {selectedTeam.status === 'dissolved'
                    ? 'Thành viên trước khi xóa'
                    : 'Thành viên'}
                </h3>
                {canManageSelectedTeam &&
                  ['forming', 'active'].includes(selectedTeam.status) &&
                  isGroupRegistrationOpen && (
                    <>
                      <button
                        className="button-secondary"
                        onClick={() => setShowInviteForm((current) => !current)}
                        type="button"
                      >
                        {showInviteForm ? 'Đóng mời thành viên' : 'Mời thành viên'}
                      </button>
                      {showInviteForm && (
                        <InviteMemberForm teamId={selectedTeam.id} />
                      )}
                    </>
                  )}
                {canManageSelectedTeam &&
                  ['forming', 'active'].includes(selectedTeam.status) &&
                  !isGroupRegistrationOpen && (
                    <p className="muted">
                      Đã hết hạn đăng ký thành viên (2 ngày kể từ khi tạo nhóm).
                    </p>
                  )}
                {selectedTeam.members?.length ? (
                  <ul className="team-members">
                    {selectedTeam.members.map((member) => (
                      <li key={member.userId}>
                        <span>
                          {formatPerson(member.fullName, member.studentCode)}
                        </span>
                        <span className="muted">
                          {member.memberRole === 'leader'
                            ? 'Trưởng nhóm'
                            : 'Thành viên'}
                          {selectedTeam.status === 'dissolved' &&
                            ` · Đã giải tán${member.leftAt ? ` (${formatDateTime(member.leftAt)})` : ''}`}
                        </span>
                        {canManageSelectedTeam &&
                          ['forming', 'active'].includes(selectedTeam.status) &&
                          member.userId !== selectedTeam.leaderUserId && (
                            <button
                              className="button-secondary"
                              onClick={() => handleRemoveMember(member.userId)}
                              type="button"
                            >
                              Xóa
                            </button>
                          )}
                        {!canManageSelectedTeam &&
                          member.userId === user?.id &&
                          member.memberRole !== 'leader' &&
                          ['forming', 'active'].includes(selectedTeam.status) && (
                            <button
                              className="button-secondary"
                              onClick={handleLeaveGroup}
                              type="button"
                            >
                              Rời nhóm
                            </button>
                          )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Chưa có dữ liệu thành viên.</p>
                )}
                {canManageSelectedTeam &&
                  ['forming', 'active'].includes(selectedTeam.status) && (
                    <JoinRequestsPanel
                      key={selectedTeam.id}
                      onApproved={handleRequestApproved}
                      teamId={selectedTeam.id}
                    />
                  )}
              </>
            )}
          </section>
        </div>
      )}
    </section>
  )
}

export default TeamsPage
