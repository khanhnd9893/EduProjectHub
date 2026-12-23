import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

process.env.VITE_USE_MOCK = 'true'
let user = {}
globalThis.localStorage = { getItem: () => JSON.stringify(user) }
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
after(() => vite.close())
const { default: reportApi } = await vite.ssrLoadModule('/src/api/reportApi.js')
const { default: notificationApi } = await vite.ssrLoadModule('/src/api/notificationApi.js')

test('mock lecturer reply is limited to author and notifies only group members', async () => {
  user = { id: 3, role: 'LECTURER', fullName: 'Other lecturer' }
  await assert.rejects(reportApi.replyFeedback(1, { content: 'Trả lời' }), /giảng viên/)

  user = { id: 2, role: 'LECTURER', fullName: 'Lecturer' }
  await reportApi.replyFeedback(1, { content: 'Trả lời nhóm' })
  const report = await reportApi.getReport(1)
  assert.equal(report.versions[0].feedback[0].replies[0].authorRole, 'lecturer')

  user = { id: 1, role: 'STUDENT' }
  assert.equal((await notificationApi.list()).filter((item) => item.body === 'Trả lời nhóm').length, 1)
  user = { id: 8, role: 'STUDENT' }
  assert.equal((await notificationApi.list()).filter((item) => item.body === 'Trả lời nhóm').length, 0)
})
