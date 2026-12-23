import apiClient from './client.js'
import { unwrap } from './response.js'
import {
  findOrThrow,
  getMockUser,
  mockResolve,
  nextId,
  nowIso,
} from './mock/helpers.js'
import {
  mockFinalGrades,
  mockReportFeedback,
  mockReports,
  mockReportVersions,
} from './mock/reportMock.js'
import { mockLecturerAssignments, mockMembers, mockTeams } from './mock/teamMock.js'
import { isStudentRole } from '../utils/roles.js'
import { isMockMode } from '../config/runtime.js'
import { addMockReportReplyNotifications } from './notificationApi.js'

const useMock = isMockMode

function mapFeedback(feedback) {
  return {
    id: Number(feedback.id),
    reportVersionId: Number(feedback.report_version_id),
    lecturerId: Number(feedback.lecturer_user_id),
    lecturerName: feedback.lecturer_name,
    content: feedback.content,
    score: feedback.score === null ? null : Number(feedback.score),
    createdAt: feedback.created_at,
    replies: (feedback.replies || []).map((reply) => ({
      id: Number(reply.id),
      feedbackId: Number(reply.feedback_id),
      authorId: Number(reply.author_user_id),
      authorName: reply.author_name,
      authorRole: reply.author_role,
      content: reply.content,
      createdAt: reply.created_at,
    })),
  }
}

function mapVersion(version) {
  return {
    id: Number(version.id),
    reportId: Number(version.report_id),
    versionNo: Number(version.version_no),
    submittedBy: Number(version.submitted_by),
    submittedByName: version.submitted_by_name,
    originalFilename: version.original_filename,
    storedFilename: version.stored_filename,
    mimeType: version.mime_type,
    fileSize: Number(version.file_size),
    note: version.note,
    attachmentLink: version.attachment_link ?? null,
    submittedAt: version.submitted_at,
    feedback: version.feedback?.map(mapFeedback),
  }
}

function mapReport(report) {
  return {
    id: Number(report.id),
    groupId: Number(report.group_id),
    groupName: report.group_name,
    title: report.title,
    reportType: report.report_type,
    description: report.description,
    deadline: report.deadline,
    status: report.status,
    createdBy: Number(report.created_by),
    createdAt: report.created_at,
    updatedAt: report.updated_at,
    hasSubmission: Number(report.has_submission) === 1,
    versions: report.versions?.map(mapVersion),
  }
}

function mapGrade(grade) {
  return {
    groupId: Number(grade.group_id),
    groupName: grade.group_name,
    studentId: Number(grade.student_id),
    studentName: grade.student_name,
    totalScore: Number(grade.total_score),
    status: grade.status,
    note: grade.note,
    publishedAt: grade.published_at,
    updatedAt: grade.updated_at,
  }
}

function mockHasLecturerScoredReport(reportId, lecturerId, excludedFeedbackId = null) {
  return mockReportFeedback.some((feedback) => {
    if (
      feedback.id === excludedFeedbackId
      || feedback.lecturerId !== Number(lecturerId)
      || feedback.score == null
    ) {
      return false
    }

    const version = mockReportVersions.find(
      (entry) => entry.id === Number(feedback.reportVersionId),
    )
    return version?.reportId === Number(reportId)
  })
}

export function calculateMockReportScores(reports, versions, feedback, teams) {
  const grouped = new Map()
  for (const report of reports) {
    const reportVersionIds = new Set(
      versions
        .filter((version) => version.reportId === report.id)
        .map((version) => version.id),
    )
    const latestScoresByLecturer = new Map()
    for (const entry of feedback) {
      if (!reportVersionIds.has(entry.reportVersionId) || entry.score == null) {
        continue
      }
      const current = latestScoresByLecturer.get(entry.lecturerId)
      if (!current || Number(entry.id) > Number(current.id)) {
        latestScoresByLecturer.set(entry.lecturerId, entry)
      }
    }
    const scores = [...latestScoresByLecturer.values()]
      .map((entry) => Number(entry.score))
    if (!scores.length) continue
    const reportScore = scores.reduce((sum, score) => sum + score, 0) / scores.length
    const team = teams.find((entry) => entry.id === report.groupId)
    if (!team) throw new Error('Không tìm thấy nhóm của báo cáo.')
    const group = grouped.get(team.id) || { groupId: team.id, groupName: team.groupName, scores: [] }
    group.scores.push(reportScore)
    grouped.set(team.id, group)
  }
  return [...grouped.values()].map(({ groupId, groupName, scores }) => ({
    groupId,
    groupName,
    totalScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
    gradedReports: scores.length,
  }))
}

const reportApi = {
  async createReport(values) {
    if (useMock) {
      if (getMockUser().role !== 'LECTURER') {
        throw new Error('Chỉ giảng viên mới được tạo đợt báo cáo.')
      }
      const report = {
        id: nextId(mockReports),
        ...values,
        groupId: Number(values.groupId),
        createdBy: getMockUser().id,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }
      mockReports.push(report)
      return { id: report.id }
    }

    return unwrap(apiClient.post('/reports.php?action=create', {
      group_id: Number(values.groupId),
      title: values.title,
      report_type: values.reportType,
      description: values.description || null,
      deadline: values.deadline || null,
      status: values.status,
    }))
  },

  async updateReport(id, values) {
    if (useMock) {
      if (getMockUser().role !== 'TRAINING_MANAGER') {
        throw new Error('Chỉ người đào tạo mới được quản lý đợt báo cáo.')
      }
      const report = findOrThrow(mockReports, id, 'Không tìm thấy đợt báo cáo')
      Object.assign(report, values, { updatedAt: nowIso() })
      return
    }

    await unwrap(apiClient.patch('/reports.php?action=update', {
      id: Number(id),
      title: values.title,
      report_type: values.reportType,
      description: values.description || null,
      deadline: values.deadline || null,
      status: values.status,
    }))
  },

  async listReports({ groupId } = {}) {
    if (useMock) {
      return mockResolve(
        mockReports.filter(
          (report) =>
            groupId === undefined || report.groupId === Number(groupId),
        ).map((report) => ({
          ...report,
          hasSubmission: mockReportVersions.some((version) => version.reportId === report.id),
        })),
      )
    }

    return (
      await unwrap(
        apiClient.get('/reports.php', {
          params: { action: 'reports', group_id: groupId },
        }),
      )
    ).map(mapReport)
  },

  async getReport(reportId) {
    if (useMock) {
      const report = findOrThrow(
        mockReports,
        reportId,
        'Không tìm thấy đợt báo cáo',
      )
      const versions = mockReportVersions
        .filter((version) => version.reportId === report.id)
        .map((version) => ({
          ...version,
          feedback: mockReportFeedback.filter(
            (entry) => entry.reportVersionId === version.id,
          ),
        }))
      return mockResolve({ ...report, versions })
    }

    return mapReport(
      await unwrap(
        apiClient.get('/reports.php', {
          params: { action: 'report', id: reportId },
        }),
      ),
    )
  },

  async downloadVersion(versionId) {
    if (useMock) {
      const version = findOrThrow(mockReportVersions, versionId, 'Không tìm thấy phiên bản báo cáo')
      if (!version.file) {
        throw new Error('Tệp mẫu không có sẵn để tải xuống.')
      }
      return version.file
    }

    const response = await apiClient.get('/reports.php', {
      params: { action: 'download', version_id: versionId },
      responseType: 'blob',
      validateStatus: () => true,
    })
    if (response.status < 200 || response.status >= 300) {
      let message = `Không thể tải tệp báo cáo (HTTP ${response.status}).`
      if (response.data.type.includes('application/json')) {
        try {
          const body = JSON.parse(await response.data.text())
          message = body.error || body.message || message
        } catch (error) {
          throw new Error(message, { cause: error })
        }
      }
      throw new Error(message)
    }
    return response.data
  },

  async submitVersion(reportId, { file, note, attachmentLink }) {
    if (useMock) {
      if (attachmentLink && !/^https?:\/\/[^\s]+$/i.test(attachmentLink)) {
        throw new Error('Liên kết đính kèm phải là URL HTTP hoặc HTTPS hợp lệ.')
      }
      const report = findOrThrow(
        mockReports,
        reportId,
        'Không tìm thấy đợt báo cáo',
      )

      if (report.status !== 'open') {
        throw new Error('Đợt báo cáo đã đóng')
      }

      const user = getMockUser()
      const versionNo =
        mockReportVersions.filter((version) => version.reportId === report.id)
          .length + 1
      const version = {
        id: nextId(mockReportVersions),
        reportId: report.id,
        versionNo,
        submittedBy: user.id,
        submittedByName: user.fullName,
        originalFilename: file.name,
        storedFilename: `report-${report.id}-v${versionNo}`,
        mimeType: file.type,
        fileSize: file.size,
        file,
        note,
        attachmentLink: attachmentLink || null,
        submittedAt: nowIso(),
      }
      mockReportVersions.push(version)
      return mockResolve(version)
    }

    const formData = new FormData()
    formData.append('report_id', String(reportId))
    formData.append('file', file)
    if (note) {
      formData.append('note', note)
    }
    if (attachmentLink) {
      formData.append('attachment_link', attachmentLink)
    }

    const version = await unwrap(
      apiClient.post('/reports.php?action=submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    )
    return {
      id: Number(version.id),
      reportId: Number(version.report_id),
      versionNo: Number(version.version_no),
    }
  },

  async addFeedback(reportVersionId, { content, score }) {
    if (useMock) {
      const user = getMockUser()
      if (user.role !== 'LECTURER') {
        throw new Error('Chỉ giảng viên mới được nhận xét báo cáo.')
      }
      const version = findOrThrow(
        mockReportVersions,
        reportVersionId,
        'Không tìm thấy phiên bản báo cáo.',
      )
      const scoreValue = score == null || score === '' ? null : Number(score)
      if (scoreValue !== null && (!Number.isFinite(scoreValue) || scoreValue < 0 || scoreValue > 10)) {
        throw new Error('Điểm phải nằm trong khoảng từ 0 đến 10.')
      }
      if (
        scoreValue !== null
        && mockHasLecturerScoredReport(version.reportId, user.id)
      ) {
        throw new Error('Bạn đã nhập điểm cho đợt báo cáo này. Hãy sửa điểm đã nhập thay vì nhập điểm mới.')
      }
      const feedback = {
        id: nextId(mockReportFeedback),
        reportVersionId: Number(reportVersionId),
        lecturerId: user.id,
        lecturerName: user.fullName,
        content,
        score: scoreValue,
        createdAt: nowIso(),
      }
      mockReportFeedback.push(feedback)
      return mockResolve(feedback)
    }

    return unwrap(
      apiClient.post('/reports.php?action=feedback', {
        report_version_id: reportVersionId,
        content,
        score: score === '' ? null : Number(score),
      }),
    )
  },

  async updateFeedbackScore(feedbackId, score) {
    if (useMock) {
      const user = getMockUser()
      if (user.role !== 'LECTURER') {
        throw new Error('Chỉ giảng viên mới được sửa điểm báo cáo.')
      }
      const feedback = findOrThrow(mockReportFeedback, feedbackId, 'Không tìm thấy nhận xét.')
      if (feedback.lecturerId !== Number(user.id)) {
        throw new Error('Chỉ giảng viên đã gửi nhận xét mới được sửa điểm.')
      }
      if (!Number.isFinite(Number(score)) || Number(score) < 0 || Number(score) > 10) {
        throw new Error('Điểm phải nằm trong khoảng từ 0 đến 10.')
      }
      const version = findOrThrow(
        mockReportVersions,
        feedback.reportVersionId,
        'Không tìm thấy phiên bản báo cáo.',
      )
      if (
        feedback.score == null
        && mockHasLecturerScoredReport(version.reportId, user.id, feedback.id)
      ) {
        throw new Error('Bạn đã nhập điểm cho đợt báo cáo này. Hãy sửa điểm đã nhập thay vì nhập điểm mới.')
      }
      feedback.score = Number(score)
      return mockResolve(undefined)
    }

    await unwrap(
      apiClient.patch('/reports.php?action=update_feedback_score', {
        feedback_id: Number(feedbackId),
        score: Number(score),
      }),
    )
  },

  async replyFeedback(feedbackId, { content }) {
    if (useMock) {
      const user = getMockUser()
      const feedback = findOrThrow(mockReportFeedback, feedbackId, 'Không tìm thấy nhận xét.')
      const version = findOrThrow(mockReportVersions, feedback.reportVersionId, 'Không tìm thấy phiên bản báo cáo.')
      const report = findOrThrow(mockReports, version.reportId, 'Không tìm thấy đợt báo cáo.')
      if (user.role === 'LECTURER') {
        const assignment = mockLecturerAssignments.find((item) => item.lecturerUserId === user.id)
        if (feedback.lecturerId !== user.id || !assignment || !assignment.groupIds.includes(report.groupId)) {
          throw new Error('Chỉ giảng viên được phân công và viết nhận xét mới được trả lời.')
        }
      } else if (!isStudentRole(user.role) || !mockMembers.some((member) =>
        member.groupId === report.groupId && member.userId === user.id && member.status === 'active')) {
        throw new Error('Bạn không được phản hồi nhận xét.')
      }
      const replies = feedback.replies || []
      const reply = {
        id: Math.max(0, ...mockReportFeedback.flatMap((entry) => (entry.replies || []).map((item) => item.id))) + 1,
        feedbackId: feedback.id,
        authorId: user.id,
        authorName: user.fullName,
        authorRole: user.role === 'LECTURER' ? 'lecturer' : 'student',
        content,
        createdAt: nowIso(),
      }
      feedback.replies = [...replies, reply]
      if (user.role === 'LECTURER') {
        addMockReportReplyNotifications(report.groupId, version.id, user.id, content)
      }
      return mockResolve(reply)
    }

    return unwrap(
      apiClient.post('/reports.php?action=reply_feedback', {
        feedback_id: feedbackId,
        content,
      }),
    )
  },

  async listReportScores() {
    if (useMock) {
      const user = getMockUser()
      const teams = isStudentRole(user.role)
        ? mockTeams.filter((team) => team.leaderUserId === user.id || mockMembers.some((member) =>
          member.groupId === team.id && member.userId === user.id && member.status === 'active'))
        : mockTeams
      const reports = mockReports.filter((report) => teams.some((team) => team.id === report.groupId))
      return mockResolve(calculateMockReportScores(reports, mockReportVersions, mockReportFeedback, teams))
    }

    return (await unwrap(apiClient.get('/reports.php', {
      params: { action: 'report_scores' },
    }))).map((grade) => ({
      groupId: Number(grade.group_id),
      groupName: grade.group_name,
      totalScore: Number(grade.total_score),
      gradedReports: Number(grade.graded_reports),
    }))
  },

  async listGrades({ groupId } = {}) {
    if (useMock) {
      const user = getMockUser()
      return mockResolve(
        mockFinalGrades.filter(
          (grade) =>
            (groupId === undefined || grade.groupId === Number(groupId)) &&
            (!isStudentRole(user.role) ||
              (grade.studentId === user.id && grade.status === 'published')),
        ),
      )
    }

    return (
      await unwrap(
        apiClient.get('/reports.php', {
          params: { action: 'grades', group_id: groupId },
        }),
      )
    ).map(mapGrade)
  },
}

export default reportApi
