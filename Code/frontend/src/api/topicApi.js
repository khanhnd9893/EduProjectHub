import apiClient from './client.js'
import { unwrap } from './response.js'
import {
  findOrThrow,
  getMockUser,
  mockResolve,
  nextId,
  nowIso,
} from './mock/helpers.js'
import { isMockMode } from '../config/runtime.js'
import { mockTeams } from './mock/teamMock.js'

const useMock = isMockMode

const mockTopics = [
  ['FR01-01', 'Xây dựng hệ thống đăng nhập', 'Nguyễn Minh Anh', 'open'],
  ['FR01-02', 'Xác thực và phân quyền người dùng', 'Trần Thị Bích', 'open'],
  ['FR02-01', 'Quản lý hồ sơ cá nhân', 'Lê Hoàng Nam', 'draft'],
  ['FR02-02', 'Thiết kế giao diện hồ sơ sinh viên', 'Phạm Thu Hà', 'closed'],
  ['FR03-01', 'Quản lý tài khoản quản trị', 'Nguyễn Minh Anh', 'open'],
  ['FR03-02', 'Theo dõi trạng thái tài khoản', 'Trần Thị Bích', 'draft'],
  ['FR04-01', 'Quản lý học kỳ đồ án', 'Lê Hoàng Nam', 'open'],
  ['FR04-02', 'Đăng ký đợt đồ án trực tuyến', 'Phạm Thu Hà', 'closed'],
  ['FR05-01', 'Cổng đăng ký đề tài', 'Nguyễn Minh Anh', 'open'],
  ['FR05-02', 'Tìm kiếm đề tài theo lĩnh vực', 'Trần Thị Bích', 'open'],
  ['FR05-03', 'Theo dõi số nhóm đăng ký', 'Lê Hoàng Nam', 'draft'],
  ['FR06-01', 'Phân công giảng viên hướng dẫn', 'Phạm Thu Hà', 'closed'],
  ['FR06-02', 'Quản lý thành viên đồ án', 'Nguyễn Minh Anh', 'open'],
  ['FR07-01', 'Dashboard tiến độ đồ án', 'Trần Thị Bích', 'open'],
  ['FR07-02', 'Báo cáo kết quả đồ án', 'Lê Hoàng Nam', 'draft'],
].map(([topicCode, title, supervisorName, status], index) => ({
  id: index + 1,
  project_round_id: 1,
  topic_code: topicCode,
  title,
  description: `Đề tài mẫu ${title.toLowerCase()} cho đợt đồ án hiện tại.`,
  supervisor_user_id: 10 + (index % 4),
  supervisor_name: supervisorName,
  max_groups: 2 + (index % 4),
  status,
  approved_groups: status === 'closed' ? 2 : index % 3,
  created_by: 3,
  created_at: nowIso(),
  updated_at: nowIso(),
}))

const mockRegistrations = [
  {
    id: 1,
    topic_id: 9,
    topic_code: 'FR05-01',
    topic_title: 'Cổng đăng ký đề tài',
    group_id: 1,
    group_name: 'Nhóm EduProjectHub',
    group_code: 'N01',
    leader_user_id: 1,
    registered_by: 1,
    registered_by_name: 'Nguyễn Văn A',
    status: 'approved',
    note: '',
    reviewer_name: null,
    reviewed_at: null,
    created_at: nowIso(),
  },
]

const mockSuggestions = []

function mapTopic(topic) {
  return {
    id: Number(topic.id),
    projectRoundId: Number(topic.project_round_id),
    roundName: topic.round_name ?? topic.roundName ?? null,
    topicCode: topic.topic_code,
    title: topic.title,
    description: topic.description,
    supervisorUserId:
      topic.supervisor_user_id == null ? null : Number(topic.supervisor_user_id),
    supervisorName: topic.supervisor_name ?? null,
    creatorName: topic.creator_name ?? null,
    maxGroups: Number(topic.max_groups),
    approvedGroups: Number(topic.approved_groups ?? 0),
    approvedGroupNames: topic.approved_group_names ?? null,
    status: topic.status,
  }
}

function mapSuggestion(suggestion) {
  return {
    id: Number(suggestion.id),
    projectRoundId: Number(suggestion.project_round_id),
    roundName: suggestion.round_name,
    groupId: Number(suggestion.group_id),
    groupName: suggestion.group_name,
    groupCode: suggestion.group_code,
    suggestedBy: Number(suggestion.suggested_by),
    proposerName: suggestion.proposer_name,
    topicCode: suggestion.topic_code,
    title: suggestion.title,
    description: suggestion.description,
    status: suggestion.status,
    reviewNote: suggestion.review_note,
    createdAt: suggestion.created_at,
  }
}

function mapRegistration(registration) {
  return {
    id: Number(registration.id),
    topicId: Number(registration.topic_id),
    topicCode: registration.topic_code,
    topicTitle: registration.topic_title,
    groupId: Number(registration.group_id),
    groupName: registration.group_name,
    groupCode: registration.group_code,
    leaderUserId: Number(registration.leader_user_id),
    registeredBy: Number(registration.registered_by),
    registeredByName: registration.registered_by_name,
    status: registration.status,
    note: registration.note,
    reviewerName: registration.reviewer_name,
    reviewedAt: registration.reviewed_at,
    createdAt: registration.created_at,
  }
}

const topicApi = {
  async listTopics(roundId) {
    if (useMock) {
      const topics = roundId
        ? mockTopics.filter((topic) => topic.project_round_id === Number(roundId))
        : mockTopics
      const visibleTopics = getMockUser().role === 'ADMIN'
        ? topics
        : topics.filter((topic) => topic.status !== 'deleted')
      return mockResolve(visibleTopics.map(mapTopic))
    }

    const topics = await unwrap(
      apiClient.get('/topics.php', {
        params: {
          action: 'topics',
          ...(roundId ? { round_id: roundId } : {}),
        },
      }),
    )
    return topics.map(mapTopic)
  },

  async listRegistrations(filters = {}) {
    if (useMock) {
      const registrations = mockRegistrations.filter((registration) =>
        Object.entries(filters).every(
          ([key, value]) => value == null || String(registration[key] ?? '') === String(value),
        ),
      )
      return mockResolve(registrations.map(mapRegistration))
    }

    const registrations = await unwrap(
      apiClient.get('/topics.php', {
        params: { action: 'registrations', ...filters },
      }),
    )
    return registrations.map(mapRegistration)
  },

  async listSuggestions() {
    if (useMock) {
      return mockResolve(
        mockSuggestions
          .filter((suggestion) => suggestion.status === 'pending')
          .map(mapSuggestion),
      )
    }

    return (
      await unwrap(
        apiClient.get('/topics.php', { params: { action: 'suggestions' } }),
      )
    ).map(mapSuggestion)
  },

  async createTopic(values) {
    if (useMock) {
      const user = getMockUser()
      const isTrainingManager = user.role === 'TRAINING_MANAGER'
      const isLeaderAction = ['suggest', 'create_and_join'].includes(values.intent)
      if (!isTrainingManager && (!isLeaderAction || !['TEAM_LEADER', 'STUDENT'].includes(user.role))) {
        throw new Error('Chỉ người đào tạo hoặc trưởng nhóm mới có quyền tạo hoặc gợi ý đề tài.')
      }

      const group = isLeaderAction
        ? findOrThrow(mockTeams, values.group_id, 'Không tìm thấy nhóm.')
        : null
      if (group && Number(group.leaderUserId) !== Number(user.id)) {
        throw new Error('Chỉ trưởng nhóm của nhóm này mới được tạo hoặc gợi ý đề tài.')
      }
      if (group && !['forming', 'active'].includes(group.status)) {
        throw new Error('Nhóm đã kết thúc hoặc giải tán, không thể tạo đề tài.')
      }
      const intent = values.intent ?? 'manage'
      if (intent === 'suggest') {
        const suggestion = {
          id: nextId(mockSuggestions),
          project_round_id: Number(group.projectRoundId),
          round_name: group.roundName,
          group_id: Number(group.id),
          group_name: group.groupName,
          group_code: group.groupCode,
          suggested_by: Number(user.id),
          proposer_name: user.fullName ?? user.full_name ?? user.username,
          topic_code: values.topic_code,
          title: values.title,
          description: values.description ?? null,
          status: 'pending',
          review_note: null,
          created_at: nowIso(),
        }
        mockSuggestions.unshift(suggestion)
        return mockResolve({ id: suggestion.id, status: 'pending' })
      }

      const topic = {
        id: nextId(mockTopics),
        project_round_id: Number(group?.projectRoundId ?? values.project_round_id),
        topic_code: values.topic_code,
        title: values.title,
        description: values.description ?? null,
        supervisor_user_id: !isLeaderAction && values.supervisor_user_id
          ? Number(values.supervisor_user_id)
          : null,
        supervisor_name: values.supervisor_name ?? null,
        max_groups: isLeaderAction ? 1 : Number(values.max_groups),
        status: intent === 'create_and_join' ? 'open' : values.status ?? 'draft',
        approved_groups: 0,
        created_by: Number(getMockUser().id),
        created_at: nowIso(),
        updated_at: nowIso(),
      }
      mockTopics.unshift(topic)
      if (intent === 'create_and_join') {
        mockRegistrations.unshift({
          id: nextId(mockRegistrations),
          topic_id: topic.id,
          topic_code: topic.topic_code,
          topic_title: topic.title,
          group_id: Number(group.id),
          group_name: group.groupName,
          group_code: group.groupCode,
          leader_user_id: Number(user.id),
          registered_by: Number(user.id),
          registered_by_name: user.fullName ?? user.full_name ?? user.username,
          status: 'approved',
          note: null,
          reviewer_name: null,
          reviewed_at: nowIso(),
          created_at: nowIso(),
        })
      }
      return mockResolve({ id: topic.id })
    }

    const result = await unwrap(apiClient.post('/topics.php?action=create', values))
    return { id: Number(result.id) }
  },

  async reviewSuggestion(id, status, reviewNote = null) {
    if (useMock) {
      if (getMockUser().role !== 'TRAINING_MANAGER') {
        throw new Error('Chỉ người đào tạo mới được duyệt gợi ý đề tài.')
      }
      if (!['accepted', 'rejected'].includes(status)) {
        throw new Error('Trạng thái xử lý gợi ý không hợp lệ.')
      }

      const suggestion = findOrThrow(mockSuggestions, id, 'Không tìm thấy gợi ý đề tài.')
      if (suggestion.status !== 'pending') {
        throw new Error('Gợi ý đề tài đã được xử lý.')
      }
      let topicId = null
      if (status === 'accepted') {
        const topic = {
          id: nextId(mockTopics),
          project_round_id: suggestion.project_round_id,
          topic_code: suggestion.topic_code,
          title: suggestion.title,
          description: suggestion.description,
          supervisor_user_id: null,
          supervisor_name: null,
          max_groups: 1,
          status: 'open',
          approved_groups: 0,
          created_by: Number(getMockUser().id),
          created_at: nowIso(),
          updated_at: nowIso(),
        }
        mockTopics.unshift(topic)
        topicId = topic.id
      }
      Object.assign(suggestion, {
        status,
        review_note: reviewNote,
        created_topic_id: topicId,
        reviewed_at: nowIso(),
      })
      return mockResolve({ id: Number(id), status, topicId })
    }

    const result = await unwrap(
      apiClient.patch('/topics.php?action=review_suggestion', {
        id,
        status,
        review_note: reviewNote,
      }),
    )
    return {
      id: Number(result.id),
      status: result.status,
      topicId: result.topic_id == null ? null : Number(result.topic_id),
    }
  },

  async updateTopic(id, values) {
    if (useMock) {
      if (getMockUser().role !== 'TRAINING_MANAGER') {
        throw new Error('Chỉ người đào tạo mới được cập nhật đề tài.')
      }

      const topic = findOrThrow(mockTopics, id, 'Không tìm thấy đề tài.')
      if (topic.status === 'deleted') {
        throw new Error('Không tìm thấy đề tài.')
      }
      Object.assign(topic, {
        ...values,
        project_round_id: values.project_round_id
          ? Number(values.project_round_id)
          : topic.project_round_id,
        max_groups: values.max_groups
          ? Number(values.max_groups)
          : topic.max_groups,
        updated_at: nowIso(),
      })
      return mockResolve(undefined)
    }

    await unwrap(apiClient.patch('/topics.php?action=update', { id, ...values }))
  },

  async deleteTopic(id) {
    if (useMock) {
      if (getMockUser().role !== 'TRAINING_MANAGER') {
        throw new Error('Chỉ người đào tạo mới được xóa đề tài.')
      }

      const topic = findOrThrow(mockTopics, id, 'Không tìm thấy đề tài.')
      if (topic.status !== 'draft') {
        throw new Error('Chỉ được xóa đề tài đang ở trạng thái bản nháp (draft).')
      }
      if (mockRegistrations.some((registration) => registration.topic_id === Number(id))) {
        throw new Error('Không thể xóa đề tài đã có nhóm sinh viên đăng ký.')
      }
      topic.status = 'deleted'
      topic.updated_at = nowIso()
      return mockResolve(undefined)
    }

    await unwrap(
      apiClient.delete('/topics.php?action=delete', { data: { id } }),
    )
  },

  async register(groupId, topicId, note = '') {
    if (useMock) {
      const topic = findOrThrow(mockTopics, topicId, 'Không tìm thấy đề tài.')
      if (topic.status !== 'open') {
        throw new Error('Đề tài không còn nhận đăng ký.')
      }

      const existing = mockRegistrations.find(
        (registration) =>
          registration.group_id === Number(groupId) &&
          ['pending', 'approved'].includes(registration.status),
      )
      if (existing) {
        throw new Error('Nhóm đã có đề tài đang đăng ký hoặc được duyệt.')
      }
      if (topic.approved_groups >= topic.max_groups) {
        throw new Error('Đề tài đã đủ số nhóm đăng ký.')
      }

      const user = getMockUser()
      const registration = {
        id: nextId(mockRegistrations),
        topic_id: topic.id,
        topic_code: topic.topic_code,
        topic_title: topic.title,
        group_id: Number(groupId),
        group_name: `Nhóm đồ án ${groupId}`,
        group_code: `N${String(groupId).padStart(2, '0')}`,
        leader_user_id: Number(user.id),
        registered_by: Number(user.id),
        registered_by_name: user.fullName || user.full_name || 'Sinh viên',
        status: 'approved',
        note,
        reviewer_name: null,
        reviewed_at: null,
        created_at: nowIso(),
      }
      mockRegistrations.push(registration)
      topic.approved_groups += 1
      return mockResolve({ id: registration.id, status: registration.status })
    }

    return unwrap(
      apiClient.post('/topics.php?action=register', {
        group_id: groupId,
        topic_id: topicId,
        note,
      }),
    )
  },

  async cancelRegistration(registrationId) {
    if (useMock) {
      const registration = mockRegistrations.find(
        (entry) => entry.id === Number(registrationId),
      )
      if (!registration) {
        throw new Error('Không tìm thấy đăng ký đề tài.')
      }

      const group = mockTeams.find(
        (entry) => entry.id === registration.group_id,
      )
      const user = getMockUser()
      if (!group || Number(group.leaderUserId) !== Number(user.id)) {
        throw new Error('Chỉ trưởng nhóm của nhóm này mới được hủy đăng ký đề tài.')
      }
      if (!['pending', 'approved'].includes(registration.status)) {
        throw new Error('Đăng ký đề tài này đã được hủy hoặc không còn hiệu lực.')
      }

      const wasApproved = registration.status === 'approved'
      registration.status = 'cancelled'
      registration.reviewed_by = Number(user.id)
      registration.reviewed_at = nowIso()
      const topic = mockTopics.find(
        (entry) => entry.id === registration.topic_id,
      )
      if (topic && wasApproved) {
        topic.approved_groups = Math.max(0, topic.approved_groups - 1)
      }
      return mockResolve({ id: registration.id, status: registration.status })
    }

    return unwrap(
      apiClient.patch('/topics.php?action=cancel_registration', {
        registration_id: registrationId,
      }),
    )
  },
}

export default topicApi
