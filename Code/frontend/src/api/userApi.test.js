import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
})
after(() => vite.close())

const { default: userApi } = await vite.ssrLoadModule('/src/api/userApi.js')
const { default: apiClient } = await vite.ssrLoadModule('/src/api/client.js')

test('resetPassword calls users.php?action=reset_password and maps email delivery status', async () => {
  const originalPost = apiClient.post
  apiClient.post = async (path, payload) => {
    assert.equal(path, '/users.php?action=reset_password')
    assert.deepEqual(payload, { id: 5 })
    return {
      data: {
        data: {
          id: '5',
          username: 'sv3',
          email: 'sv3@example.com',
          role: 'team_leader',
          temporary_password: 'TempPass123!',
          email_sent: true,
          email_error: null,
        },
      },
    }
  }
  try {
    const result = await userApi.resetPassword(5)
    assert.deepEqual(result, {
      userId: 5,
      username: 'sv3',
      email: 'sv3@example.com',
      role: 'TEAM_LEADER',
      temporaryPassword: 'TempPass123!',
      emailSent: true,
      emailError: null,
    })
  } finally {
    apiClient.post = originalPost
  }
})

test('resetPassword preserves emailError when mail delivery fails', async () => {
  const originalPost = apiClient.post
  apiClient.post = async () => ({
    data: {
      data: {
        id: 2,
        username: 'gv',
        email: 'gv@example.com',
        role: 'lecturer',
        temporary_password: 'TempPass456!',
        email_sent: false,
        email_error: 'Chưa cấu hình SMTP.',
      },
    },
  })
  try {
    const result = await userApi.resetPassword(2)
    assert.equal(result.emailSent, false)
    assert.equal(result.emailError, 'Chưa cấu hình SMTP.')
    assert.equal(result.role, 'LECTURER')
  } finally {
    apiClient.post = originalPost
  }
})
