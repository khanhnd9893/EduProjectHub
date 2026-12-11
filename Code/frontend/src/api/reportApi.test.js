import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
after(() => vite.close())
const { default: reportApi } = await vite.ssrLoadModule('/src/api/reportApi.js')
const { calculateMockReportScores } = await vite.ssrLoadModule('/src/api/reportApi.js')
const { default: apiClient } = await vite.ssrLoadModule('/src/api/client.js')
const { validateReportFile } = await vite.ssrLoadModule('/src/features/reports/reportFile.js')

test('report upload accepts ZIP up to 100 MiB and rejects invalid files', () => {
  const max = 100 * 1024 * 1024
  assert.equal(validateReportFile({ name: 'report.ZIP', size: max }), '')
  assert.match(validateReportFile({ name: 'report.zip', size: max + 1 }), /100 MB/)
  assert.match(validateReportFile({ name: 'report.zip', size: 0 }), /1 byte/)
  assert.match(validateReportFile({ name: 'report.exe', size: 1 }), /định dạng/)
})

test('download requests the selected version and returns its file', async () => {
  const originalGet = apiClient.get
  const file = new Blob(['report'], { type: 'application/pdf' })
  apiClient.get = async (path, options) => {
    assert.equal(path, '/reports.php')
    assert.deepEqual(options.params, { action: 'download', version_id: 42 })
    assert.equal(options.responseType, 'blob')
    return { status: 200, data: file }
  }
  try {
    assert.equal(await reportApi.downloadVersion(42), file)
  } finally {
    apiClient.get = originalGet
  }
})

test('download displays the server error instead of downloading it', async () => {
  const originalGet = apiClient.get
  apiClient.get = async () => ({
    status: 403,
    data: new Blob([JSON.stringify({ error: 'Không có quyền xem báo cáo.' })], { type: 'application/json' }),
  })
  try {
    await assert.rejects(reportApi.downloadVersion(42), /Không có quyền xem báo cáo/)
  } finally {
    apiClient.get = originalGet
  }
})

test('report scores average one score per lecturer across each report round', () => {
  const teams = [{ id: 1, groupName: 'A' }]
  const reports = [1, 2].map((id) => ({ id, groupId: 1 }))
  const versions = [
    { id: 1, reportId: 1, versionNo: 1 },
    { id: 2, reportId: 1, versionNo: 2 },
    { id: 3, reportId: 2, versionNo: 1 },
  ]
  const feedback = [
    { id: 1, lecturerId: 2, reportVersionId: 1, score: 10 },
    { id: 2, lecturerId: 2, reportVersionId: 2, score: 6 },
    { id: 3, lecturerId: 3, reportVersionId: 2, score: 10 },
    { id: 4, lecturerId: 4, reportVersionId: 3, score: 9 },
  ]
  assert.deepEqual(calculateMockReportScores(reports, versions, feedback, teams), [
    { groupId: 1, groupName: 'A', totalScore: 8.5, gradedReports: 2 },
  ])
})

test('report scores endpoint maps group-level result', async () => {
  const originalGet = apiClient.get
  apiClient.get = async (path, options) => {
    assert.equal(path, '/reports.php')
    assert.deepEqual(options.params, { action: 'report_scores' })
    return { data: { data: [{ group_id: '1', group_name: 'A', total_score: '7.000', graded_reports: '2' }] } }
  }
  try {
    assert.deepEqual(await reportApi.listReportScores(), [
      { groupId: 1, groupName: 'A', totalScore: 7, gradedReports: 2 },
    ])
  } finally {
    apiClient.get = originalGet
  }
})

test('report feedback preserves two decimal places when sent and read', async () => {
  const originalPost = apiClient.post
  const originalGet = apiClient.get
  apiClient.post = async (path, body) => {
    assert.equal(path, '/reports.php?action=feedback')
    assert.equal(body.score, 0.25)
    return { data: { data: { id: 1 } } }
  }
  apiClient.get = async () => ({
    data: { data: { id: 1, versions: [{
      id: 2,
      feedback: [{ id: 1, report_version_id: 2, score: '0.25' }],
    }] } },
  })

  try {
    await reportApi.addFeedback(2, { content: 'Nhận xét', score: '0.25' })
    const report = await reportApi.getReport(1)
    assert.equal(report.versions[0].feedback[0].score, 0.25)
  } finally {
    apiClient.post = originalPost
    apiClient.get = originalGet
  }
})

test('report replies preserve their author and role', async () => {
  const originalGet = apiClient.get
  apiClient.get = async () => ({
    data: { data: { id: 1, versions: [{
      id: 2,
      feedback: [{ id: 3, report_version_id: 2, score: null, replies: [
        { id: 4, feedback_id: 3, author_user_id: 7, author_name: 'Giảng viên', author_role: 'lecturer', content: 'Trả lời' },
        { id: 5, feedback_id: 3, author_user_id: 8, author_name: 'Sinh viên', author_role: 'student', content: 'Cảm ơn' },
      ] }],
    }] } },
  })
  try {
    const report = await reportApi.getReport(1)
    const replies = report.versions[0].feedback[0].replies
    assert.deepEqual(replies.map(({ authorId, authorName, authorRole }) => ({ authorId, authorName, authorRole })), [
      { authorId: 7, authorName: 'Giảng viên', authorRole: 'lecturer' },
      { authorId: 8, authorName: 'Sinh viên', authorRole: 'student' },
    ])
  } finally {
    apiClient.get = originalGet
  }
})

test('updateFeedbackScore sends the selected feedback ID and score', async () => {
  const originalPatch = apiClient.patch
  apiClient.patch = async (path, body) => {
    assert.equal(path, '/reports.php?action=update_feedback_score')
    assert.deepEqual(body, { feedback_id: 42, score: 8.5 })
    return { data: { message: 'Đã cập nhật điểm báo cáo.' } }
  }
  try {
    await reportApi.updateFeedbackScore(42, 8.5)
  } finally {
    apiClient.patch = originalPatch
  }
})
