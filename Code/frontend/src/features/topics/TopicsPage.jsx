import { useCallback, useEffect, useMemo, useState } from 'react'
import PageHeading from '../../components/PageHeading.jsx'
import semesterApi from '../../api/semesterApi.js'
import teamApi from '../../api/teamApi.js'
import topicApi from '../../api/topicApi.js'
import { useAuth } from '../../contexts/useAuth.js'
import { isStudentRole, topicManagerRoles } from '../../utils/roles.js'

const registrationStatuses = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
  cancelled: 'Đã hủy',
}

const emptyForm = {
  projectRoundId: '',
  groupId: '',
  topicCode: '',
  title: '',
  description: '',
  supervisorUserId: '',
  maxGroups: 1,
  status: 'draft',
}

function TopicsPage() {
  const { role, user } = useAuth()
  const [topics, setTopics] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [teams, setTeams] = useState([])
  const [lecturers, setLecturers] = useState([])
  const [semesters, setSemesters] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [registeringKey, setRegisteringKey] = useState('')
  const [cancellingRegistrationId, setCancellingRegistrationId] = useState(null)
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 6

  const fetchData = useCallback(
    () => Promise.all([
      topicApi.listTopics(),
      teamApi.listTeams(),
      (topicManagerRoles.includes(role) || isStudentRole(role))
        ? semesterApi.listSemesters()
        : Promise.resolve([]),
      topicApi.listRegistrations(),
      role === 'TRAINING_MANAGER'
        ? topicApi.listSuggestions()
        : Promise.resolve([]),
      role === 'TRAINING_MANAGER'
        ? teamApi.listLecturerAssignments()
        : Promise.resolve([]),
    ]),
    [role],
  )

  const applyData = useCallback(([topicList, teamList, semesterList, registrationList, suggestionList, lecturerList]) => {
    setTopics(topicList)
    setTeams(teamList)
    setSemesters(semesterList)
    setRegistrations(registrationList)
    setSuggestions(suggestionList)
    setLecturers(lecturerList)
  }, [])

  const loadData = useCallback(async () => {
    applyData(await fetchData())
  }, [applyData, fetchData])

  useEffect(() => {
    let active = true
    fetchData()
      .then((data) => {
        if (active) {
          applyData(data)
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Không thể tải đề tài.')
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
  }, [applyData, fetchData])

  const myGroups = useMemo(
    () => teams.filter((team) => team.leaderUserId === user?.id),
    [teams, user?.id],
  )

  async function handleCreate(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsSaving(true)
    try {
      await topicApi.createTopic({
        project_round_id: Number(form.projectRoundId || semesters[0]?.id),
        topic_code: form.topicCode,
        title: form.title,
        description: form.description || null,
        supervisor_user_id: form.supervisorUserId || null,
        max_groups: Number(form.maxGroups),
        status: form.status,
      })
      setForm((current) => ({
        ...emptyForm,
        projectRoundId: current.projectRoundId || String(semesters[0]?.id ?? ''),
      }))
      await loadData()
      setNotice('Đã tạo đề tài.')
    } catch (saveError) {
      setError(saveError.message || 'Không thể tạo đề tài.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleLeaderCreate(intent) {
    if (!['suggest', 'create_and_join'].includes(intent)) {
      setError('Thao tác tạo đề tài không hợp lệ.')
      return
    }

    const selectedGroupId = form.groupId || String(myGroups[0]?.id ?? '')
    const selectedGroup = myGroups.find(
      (group) => String(group.id) === selectedGroupId,
    )
    if (!selectedGroup) {
      setError('Vui lòng chọn nhóm trước khi tạo đề tài.')
      return
    }

    setError('')
    setNotice('')
    setIsSaving(true)
    try {
      const created = await topicApi.createTopic({
        intent,
        group_id: Number(selectedGroup.id),
        topic_code: form.topicCode,
        title: form.title,
        description: form.description || null,
      })
      if (intent === 'create_and_join') {
        setRegistrations((current) => [
          ...current.filter((registration) =>
            registration.groupId !== selectedGroup.id ||
            !['pending', 'approved'].includes(registration.status),
          ),
          {
            id: 0,
            topicId: created.id,
            topicCode: form.topicCode,
            topicTitle: form.title,
            groupId: selectedGroup.id,
            status: 'approved',
          },
        ])
      }
      setForm((current) => ({
        ...emptyForm,
        groupId: current.groupId,
      }))
      await loadData()
      setNotice(intent === 'suggest'
        ? 'Đã gửi gợi ý đề tài cho người đào tạo.'
        : 'Đã tạo đề tài và đăng ký thành công cho nhóm.')
    } catch (saveError) {
      setError(saveError.message || 'Không thể gửi đề xuất đề tài.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleStatusChange(topic, status) {
    setError('')
    try {
      await topicApi.updateTopic(topic.id, { status })
      await loadData()
    } catch (updateError) {
      setError(updateError.message || 'Không thể cập nhật trạng thái đề tài.')
    }
  }

  async function handleSupervisorChange(topic, lecturerId) {
    setError('')
    setNotice('')
    try {
      const lecturer = lecturers.find(
        (entry) => String(entry.id) === String(lecturerId),
      )
      await topicApi.updateTopic(topic.id, {
        supervisor_user_id: lecturerId ? Number(lecturerId) : null,
        supervisor_name: lecturer?.fullName ?? null,
      })
      await loadData()
      setNotice(lecturer
        ? `Đã phân công giảng viên ${lecturer.fullName} cho đề tài.`
        : 'Đã bỏ phân công giảng viên khỏi đề tài.')
    } catch (updateError) {
      setError(updateError.message || 'Không thể phân công giảng viên.')
    }
  }

  async function handleDelete(topic) {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa đề tài "${topic.title}"?`)) {
      return
    }

    setError('')
    setNotice('')
    try {
      await topicApi.deleteTopic(topic.id)
      await loadData()
      setNotice('Đã xóa đề tài. Đề tài chỉ còn hiển thị với quản trị viên.')
    } catch (deleteError) {
      setError(deleteError.message || 'Không thể xóa đề tài.')
    }
  }

  async function handleRegister(topic, groupId) {
    setError('')
    setNotice('')
    setRegisteringKey(`${topic.id}-${groupId}`)
    try {
      await topicApi.register(groupId, topic.id)
      setRegistrations((current) => [
        ...current.filter((registration) =>
          registration.groupId !== groupId ||
          !['pending', 'approved'].includes(registration.status),
        ),
        {
          id: 0,
          topicId: topic.id,
          topicCode: topic.topicCode,
          topicTitle: topic.title,
          groupId,
          status: 'approved',
        },
      ])
      await loadData()
      setNotice('Nhóm đã tham gia đề tài thành công.')
    } catch (registerError) {
      setError(registerError.message || 'Không thể đăng ký đề tài.')
    } finally {
      setRegisteringKey('')
    }
  }

  async function handleCancelRegistration(registration) {
    if (!window.confirm(`Hủy đăng ký đề tài "${registration.topicTitle}" cho nhóm ${registration.groupName}?`)) {
      return
    }

    setError('')
    setNotice('')
    setCancellingRegistrationId(registration.id)
    try {
      await topicApi.cancelRegistration(registration.id)
      await loadData()
      setNotice('Đã hủy đăng ký đề tài cho nhóm.')
    } catch (cancelError) {
      setError(cancelError.message || 'Không thể hủy đăng ký đề tài.')
    } finally {
      setCancellingRegistrationId(null)
    }
  }

  async function handleReviewSuggestion(suggestion, status) {
    setError('')
    setNotice('')
    setIsSaving(true)
    try {
      await topicApi.reviewSuggestion(suggestion.id, status)
      await loadData()
      setNotice(status === 'accepted'
        ? `Đã duyệt gợi ý "${suggestion.title}" và công khai đề tài.`
        : `Đã từ chối gợi ý "${suggestion.title}".`)
    } catch (reviewError) {
      setError(reviewError.message || 'Không thể xử lý gợi ý đề tài.')
    } finally {
      setIsSaving(false)
    }
  }

  const canCreate = role === 'TRAINING_MANAGER'
  const canEdit = role === 'TRAINING_MANAGER'
  const canSuggestOrCreate = isStudentRole(role) && myGroups.length > 0
  const selectedTopicIds = useMemo(() => new Set(
    registrations
      .filter((registration) =>
        myGroups.some((group) => group.id === registration.groupId) &&
        registration.status === 'approved',
      )
      .map((registration) => registration.topicId),
  ), [myGroups, registrations])
  const hasSelectedTopic = selectedTopicIds.size > 0
  const filteredTopics = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase()
    const roundTopics = isStudentRole(role) && myGroups.length > 0
      ? topics.filter((topic) =>
          myGroups.some(
            (group) =>
              Number(group.projectRoundId) === Number(topic.projectRoundId),
          ),
        )
      : topics
    const groupTopics = hasSelectedTopic
      ? roundTopics.filter((topic) => selectedTopicIds.has(topic.id))
      : roundTopics
    if (!normalizedKeyword) return groupTopics
    return groupTopics.filter((topic) =>
      [topic.topicCode, topic.title, topic.description, topic.supervisorName]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedKeyword)),
    )
  }, [hasSelectedTopic, keyword, myGroups, role, selectedTopicIds, topics])
  const pageCount = Math.max(1, Math.ceil(filteredTopics.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleTopics = filteredTopics.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  return (
    <section className="dashboard-page">
      <PageHeading
        eyebrow="Đồ án"
        title="Đề tài đồ án"
        description={hasSelectedTopic
          ? 'Nhóm của bạn đã chọn đề tài. Danh sách chỉ hiển thị đề tài đã chọn.'
          : 'Tìm đề tài phù hợp hoặc gửi gợi ý để người đào tạo xem xét.'}
        status={isLoading ? 'Đang tải' : `${filteredTopics.length} đề tài`}
      />
      {error && <p className="alert-error" role="alert">{error}</p>}
      {notice && <p className="success-message" role="status">{notice}</p>}

      {canEdit && (
        <section className="workspace-panel topic-suggestions">
          <h2>Gợi ý đề tài cần xem xét</h2>
          {suggestions.length === 0 ? (
            <p className="muted">Hiện không có gợi ý nào đang chờ xử lý.</p>
          ) : (
            <div className="topic-suggestion-list">
              {suggestions.map((suggestion) => (
                <article className="topic-suggestion" key={suggestion.id}>
                  <div>
                    <p className="eyebrow">
                      {suggestion.topicCode} · {suggestion.roundName}
                    </p>
                    <h3>{suggestion.title}</h3>
                    <p className="muted">
                      Nhóm {suggestion.groupName} · Đề xuất bởi {suggestion.proposerName}
                    </p>
                    <p className="muted">{suggestion.description || 'Chưa có mô tả.'}</p>
                  </div>
                  <div className="topic-register-actions">
                    <button
                      disabled={isSaving}
                      onClick={() => handleReviewSuggestion(suggestion, 'accepted')}
                      type="button"
                    >
                      Duyệt và công khai
                    </button>
                    <button
                      className="button-secondary"
                      disabled={isSaving}
                      onClick={() => handleReviewSuggestion(suggestion, 'rejected')}
                      type="button"
                    >
                      Từ chối
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {canSuggestOrCreate && !hasSelectedTopic && (
        <form
          className="workspace-panel data-form topic-form"
          onSubmit={(event) => event.preventDefault()}
        >
          <h2>Gợi ý hoặc tự tạo đề tài</h2>
          <p className="muted">
            Gửi gợi ý để người đào tạo xem xét, hoặc tạo đề tài và đăng ký ngay cho nhóm.
          </p>
          <div className="form-grid">
            <label className="field-control">
              Nhóm
              <select
                onChange={(event) => setForm((current) => ({ ...current, groupId: event.target.value }))}
                required
                value={form.groupId || String(myGroups[0]?.id ?? '')}
              >
                {myGroups.map((group) => (
                  <option key={group.id} value={group.id}>{group.groupName}</option>
                ))}
              </select>
            </label>
            <label className="field-control">
              Mã đề tài
              <input onChange={(event) => setForm((current) => ({ ...current, topicCode: event.target.value }))} required value={form.topicCode} />
            </label>
            <label className="field-control">
              Tên đề tài
              <input onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required value={form.title} />
            </label>
          </div>
          <label className="field-control">
            Mô tả
            <textarea onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows="3" value={form.description} />
          </label>
          <div className="topic-register-actions">
            <button
              disabled={isSaving}
              onClick={() => handleLeaderCreate('suggest')}
              type="button"
            >
              {isSaving ? 'Đang gửi...' : 'Gửi gợi ý đề tài'}
            </button>
            <button
              className="button-secondary"
              disabled={
                isSaving ||
                myGroups.some((group) =>
                  String(group.id) === (form.groupId || String(myGroups[0]?.id ?? '')) &&
                  registrations.some((registration) =>
                    registration.groupId === group.id &&
                    ['pending', 'approved'].includes(registration.status),
                  ),
                )
              }
              onClick={() => handleLeaderCreate('create_and_join')}
              type="button"
            >
              {isSaving ? 'Đang tạo...' : 'Tạo đề tài và tham gia'}
            </button>
          </div>
        </form>
      )}

      {canCreate && (
        <form className="workspace-panel data-form topic-form" onSubmit={handleCreate}>
          <h2>Tạo đề tài mới</h2>
          <div className="form-grid">
            <label className="field-control">
              Đợt đồ án
              <select
                onChange={(event) => setForm((current) => ({ ...current, projectRoundId: event.target.value }))}
                required
                value={form.projectRoundId || String(semesters[0]?.id ?? '')}
              >
                {semesters.map((semester) => (
                  <option key={semester.id} value={semester.id}>{semester.roundName}</option>
                ))}
              </select>
            </label>
            <label className="field-control">
              Mã đề tài
              <input onChange={(event) => setForm((current) => ({ ...current, topicCode: event.target.value }))} required value={form.topicCode} />
            </label>
            <label className="field-control">
              Tên đề tài
              <input onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required value={form.title} />
            </label>
            <label className="field-control">
              Số nhóm tối đa
              <input min="1" onChange={(event) => setForm((current) => ({ ...current, maxGroups: Number(event.target.value) }))} required type="number" value={form.maxGroups} />
            </label>
            <label className="field-control">
              Trạng thái
              <select onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))} value={form.status}>
                <option value="draft">Bản nháp</option>
                <option value="open">Đang nhận đăng ký</option>
                <option value="closed">Đã đóng</option>
              </select>
            </label>
          </div>
          <label className="field-control">
            Mô tả
            <textarea onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows="3" value={form.description} />
          </label>
          <button disabled={isSaving || semesters.length === 0} type="submit">
            {isSaving ? 'Đang lưu...' : 'Thêm đề tài'}
          </button>
        </form>
      )}

      {!hasSelectedTopic && <section className="workspace-panel topic-search">
        <label className="field-control" htmlFor="topic-keyword">
          Tìm kiếm đề tài
          <input
            id="topic-keyword"
            onChange={(event) => {
              setKeyword(event.target.value)
              setPage(1)
            }}
            placeholder="Mã, tên, mô tả hoặc giảng viên"
            type="search"
            value={keyword}
          />
        </label>
      </section>}

      {isLoading ? (
        <p role="status">Đang tải đề tài...</p>
      ) : filteredTopics.length === 0 ? (
        <section className="workspace-panel teams-message">
          {hasSelectedTopic
            ? 'Không tìm thấy đề tài nhóm đã chọn.'
            : 'Không có đề tài nào'}
        </section>
      ) : (
        <div className="topic-grid">
          {visibleTopics.map((topic) => {
            return (
              <article className="workspace-panel topic-card" key={topic.id}>
                <p className="eyebrow">
                  Đợt đồ án: {topic.roundName || `Đợt ${topic.projectRoundId}`}
                </p>
                <h2>{topic.title}</h2>
                <p className="muted">{topic.description || 'Chưa có mô tả.'}</p>
                {(!isStudentRole(role) ||
                  (selectedTopicIds.has(topic.id) && topic.supervisorName)) && (
                  <p className="muted">
                    Hướng dẫn: {topic.supervisorName || 'Chưa phân công'}
                  </p>
                )}
                {canEdit && topic.approvedGroups > 0 && topic.approvedGroupNames && (
                  <p className="muted">Nhóm đã đăng ký: {topic.approvedGroupNames}</p>
                )}
                {canEdit && topic.approvedGroups > 0 && (
                  <label className="field-control topic-status-control">
                    Phân công giảng viên
                    <select
                      aria-label={`Phân công giảng viên cho ${topic.title}`}
                      onChange={(event) => handleSupervisorChange(topic, event.target.value)}
                      value={topic.supervisorUserId ? String(topic.supervisorUserId) : ''}
                    >
                      <option value="">Chưa phân công</option>
                      {lecturers.map((lecturer) => (
                        <option key={lecturer.id} value={lecturer.id}>
                          {lecturer.fullName}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {canEdit && topic.status !== 'deleted' && (
                  <>
                    <label className="field-control topic-status-control">
                      Trạng thái
                      <select
                        aria-label={`Sửa trạng thái ${topic.title}`}
                        onChange={(event) => handleStatusChange(topic, event.target.value)}
                        value={topic.status}
                      >
                        <option value="draft">Bản nháp</option>
                        <option value="open">Đang nhận đăng ký</option>
                        <option value="closed">Đã đóng</option>
                      </select>
                    </label>
                    {topic.status === 'draft' &&
                      !registrations.some((registration) => registration.topicId === topic.id) && (
                        <button
                          className="button-secondary"
                          onClick={() => handleDelete(topic)}
                          type="button"
                        >
                          Xóa đề tài
                        </button>
                      )}
                  </>
                )}
                {isStudentRole(role) && (
                  <div className="topic-register-actions">
                    {myGroups.length > 0 ? (
                      myGroups.map((group) => {
                        const remainingSlots = topic.maxGroups - topic.approvedGroups
                        const existingRegistration = registrations.find(
                          (registration) =>
                            registration.groupId === group.id &&
                            ['pending', 'approved'].includes(registration.status),
                        )
                        const isThisTopic = existingRegistration?.topicId === topic.id

                        if (existingRegistration) {
                          return (
                            <span key={group.id} className="topic-registration-status">
                              <span className="status-chip">
                                {group.groupName}: {isThisTopic
                                  ? (existingRegistration.status === 'approved' ? 'Đã tham gia đề tài' : 'Đang chờ xử lý')
                                  : `Đã đăng ký đề tài khác (${registrationStatuses[existingRegistration.status] || existingRegistration.status})`}
                              </span>
                              {isThisTopic && (
                                <button
                                  className="button-secondary"
                                  disabled={cancellingRegistrationId !== null}
                                  onClick={() => handleCancelRegistration(existingRegistration)}
                                  type="button"
                                >
                                  {cancellingRegistrationId === existingRegistration.id
                                    ? 'Đang hủy...'
                                    : 'Hủy chọn đề tài'}
                                </button>
                              )}
                            </span>
                          )
                        }

                        return (
                          <button
                            className="button-secondary"
                            disabled={
                              topic.status !== 'open' ||
                              remainingSlots <= 0 ||
                              registeringKey === `${topic.id}-${group.id}`
                            }
                            key={group.id}
                            onClick={() => handleRegister(topic, group.id)}
                            type="button"
                          >
                            {topic.status !== 'open'
                              ? `${group.groupName}: Đã đóng nhận đăng ký`
                              : remainingSlots <= 0
                                ? `${group.groupName}: Đã hết chỉ tiêu`
                                : registeringKey === `${topic.id}-${group.id}`
                                  ? 'Đang đăng ký...'
                                  : `Tham gia đề tài cho ${group.groupName}`}
                          </button>
                        )
                      })
                    ) : (
                      <p className="muted" style={{ fontSize: '0.875rem', fontStyle: 'italic' }}>
                        Chỉ trưởng nhóm mới có quyền đăng ký đề tài.
                      </p>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
      {!isLoading && !hasSelectedTopic && filteredTopics.length > 0 && (
        <nav aria-label="Phân trang đề tài" className="topic-pagination">
          {/* TODO: chuyển sang phân trang backend khi topics.php hỗ trợ page/pageSize và total. */}
          <button
            className="button-secondary"
            disabled={currentPage === 1}
            onClick={() => setPage((current) => current - 1)}
            type="button"
          >
            Trước
          </button>
          <span>Trang {currentPage}/{pageCount}</span>
          <button
            className="button-secondary"
            disabled={currentPage === pageCount}
            onClick={() => setPage((current) => current + 1)}
            type="button"
          >
            Sau
          </button>
        </nav>
      )}

    </section>
  )
}

export default TopicsPage
