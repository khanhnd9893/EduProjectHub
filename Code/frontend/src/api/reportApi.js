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
import { mockMembers, mockTeams } from './mock/teamMock.js'
import { isStudentRole } from '../utils/roles.js'
import { isMockMode } from '../config/runtime.js'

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
      studentId: Number(reply.student_user_id),
      studentName: reply.student_name,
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

export function calculateMockReportScores(reports, versions, feedback, teams) {
  const grouped = new Map()
  for (const report of reports) {
    const latest = versions.filter((version) => version.reportId === report.id)
      .sort((a, b) => b.versionNo - a.versionNo)[0]
    if (!latest) continue
    const scores = feedback.filter((entry) => entry.reportVersionId === latest.id && entry.score != null)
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
      if (getMockUser().role !== 'TRAINING_MANAGER') {
        throw new Error('Chỉ người đào tạo mới được quản lý đợt báo cáo.')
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
      const feedback = {
        id: nextId(mockReportFeedback),
        reportVersionId: Number(reportVersionId),
        lecturerId: user.id,
        lecturerName: user.fullName,
        content,
        score: score === '' ? null : Number(score),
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

  // Sinh viên trong nhóm trả lời một nhận xét của giảng viên.
  async replyFeedback(feedbackId, { content }) {
    if (useMock) {
      const user = getMockUser()
      if (!isStudentRole(user.role)) {
        throw new Error('Chỉ sinh viên mới được phản hồi nhận xét.')
      }
      const feedback = findOrThrow(mockReportFeedback, feedbackId, 'Không tìm thấy nhận xét.')
      const replies = feedback.replies || []
      const reply = {
        id: Math.max(0, ...mockReportFeedback.flatMap((entry) => (entry.replies || []).map((item) => item.id))) + 1,
        feedbackId: feedback.id,
        studentId: user.id,
        studentName: user.fullName,
        content,
        createdAt: nowIso(),
      }
      feedback.replies = [...replies, reply]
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
