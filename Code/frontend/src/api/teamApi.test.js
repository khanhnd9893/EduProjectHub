import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
})
after(() => vite.close())

const { default: teamApi, resolveMockTeamStatus } =
  await vite.ssrLoadModule('/src/api/teamApi.js')
const { default: notificationApi, addMockTeamInvitationNotification } =
  await vite.ssrLoadModule('/src/api/notificationApi.js')
const { default: apiClient } = await vite.ssrLoadModule('/src/api/client.js')
const { canViewAllGroups } = await vite.ssrLoadModule('/src/utils/roles.js')

test('canViewAllGroups allows lecturer, admin, and training manager only', () => {
  assert.equal(canViewAllGroups('LECTURER'), true)
  assert.equal(canViewAllGroups('ADMIN'), true)
  assert.equal(canViewAllGroups('TRAINING_MANAGER'), true)
  assert.equal(canViewAllGroups('STUDENT'), false)
})

test('listTeams forwards scope and maps creator, leader, and dissolved fields', async () => {
  const originalGet = apiClient.get
  apiClient.get = async (path, options) => {
    assert.equal(path, '/groups.php')
    assert.deepEqual(options.params, {
      action: 'groups',
      round_id: undefined,
      status: 'dissolved',
      scope: 'assigned',
    })
    return {
      data: {
        data: [
          {
            id: '12',
            group_code: 'N12',
            group_name: 'Nhóm đã xóa demo',
            description: null,
            project_round_id: '1',
            round_name: 'HK1',
            leader_user_id: '9',
            leader_name: 'Trưởng nhóm demo',
            leader_student_code: 'SV007',
            created_by: '9',
            creator_name: 'Trưởng nhóm demo',
            creator_student_code: 'SV007',
            creator_role: 'student',
            status: 'dissolved',
            active_member_count: '0',
            total_member_count: '2',
            created_at: '2026-11-20 08:00:00',
            updated_at: '2026-11-21 09:00:00',
            dissolved_at: '2026-11-21 09:00:00',
          },
        ],
      },
    }
  }
  try {
    const teams = await teamApi.listTeams({
      status: 'dissolved',
      scope: 'assigned',
    })
    assert.equal(teams.length, 1)
    assert.deepEqual(teams[0], {
      id: 12,
      groupCode: 'N12',
      groupName: 'Nhóm đã xóa demo',
      description: null,
      projectRoundId: 1,
      roundName: 'HK1',
      leaderUserId: 9,
      leaderName: 'Trưởng nhóm demo',
      leaderStudentCode: 'SV007',
      createdBy: 9,
      creatorName: 'Trưởng nhóm demo',
      creatorStudentCode: 'SV007',
      creatorRole: 'student',
      status: 'dissolved',
      activeMemberCount: 0,
      totalMemberCount: 2,
      createdAt: '2026-11-20 08:00:00',
      updatedAt: '2026-11-21 09:00:00',
      dissolvedAt: '2026-11-21 09:00:00',
      members: undefined,
    })
  } finally {
    apiClient.get = originalGet
  }
})

test('getTeam maps member studentCode and dissolved membership metadata', async () => {
  const originalGet = apiClient.get
  apiClient.get = async (path, options) => {
    assert.equal(path, '/groups.php')
    assert.deepEqual(options.params, { action: 'group', id: 12 })
    return {
      data: {
        data: {
          id: 12,
          group_code: 'N12',
          group_name: 'Nhóm đã xóa demo',
          description: 'Mô tả',
          project_round_id: 1,
          round_name: 'HK1',
          leader_user_id: 9,
          leader_name: 'Trưởng nhóm demo',
          leader_student_code: 'SV007',
          created_by: 9,
          creator_name: 'Trưởng nhóm demo',
          creator_student_code: 'SV007',
          creator_role: 'student',
          status: 'dissolved',
          created_at: '2026-11-20 08:00:00',
          updated_at: '2026-11-21 09:00:00',
          dissolved_at: '2026-11-21 09:00:00',
          members: [
            {
              group_member_id: 30,
              user_id: 9,
              student_code: 'SV007',
              full_name: 'Trưởng nhóm demo',
              member_role: 'leader',
              status: 'removed',
              joined_at: '2026-11-20 08:00:00',
              left_at: '2026-11-21 09:00:00',
            },
          ],
        },
      },
    }
  }
  try {
    const team = await teamApi.getTeam(12)
    assert.equal(team.members.length, 1)
    assert.equal(team.members[0].studentCode, 'SV007')
    assert.equal(team.members[0].status, 'removed')
    assert.equal(team.members[0].leftAt, '2026-11-21 09:00:00')
  } finally {
    apiClient.get = originalGet
  }
})

test('listLecturerAssignments maps lecturer details and assigned group IDs', async () => {
  const originalGet = apiClient.get
  apiClient.get = async (path, options) => {
    assert.equal(path, '/groups.php')
    assert.deepEqual(options.params, { action: 'lecturer_assignments' })
    return {
      data: {
        data: [
          {
            id: '2',
            full_name: 'TS. Trần Thị B',
            department: 'Công nghệ thông tin',
            group_ids: ['1', '3'],
          },
        ],
      },
    }
  }
  try {
    assert.deepEqual(await teamApi.listLecturerAssignments(), [
      {
        id: 2,
        fullName: 'TS. Trần Thị B',
        department: 'Công nghệ thông tin',
        groupIds: [1, 3],
      },
    ])
  } finally {
    apiClient.get = originalGet
  }
})

test('assignLecturersRandomly returns the randomized lecturer assignments', async () => {
  const originalPost = apiClient.post
  apiClient.post = async (path, payload) => {
    assert.equal(path, '/groups.php?action=assign_lecturers_random')
    assert.deepEqual(payload, {})
    return {
      data: {
        data: [
          {
            id: '2',
            full_name: 'TS. Trần Thị B',
            department: 'Công nghệ thông tin',
            group_ids: ['1', '3'],
          },
        ],
      },
    }
  }
  try {
    assert.deepEqual(await teamApi.assignLecturersRandomly(), [
      {
        id: 2,
        fullName: 'TS. Trần Thị B',
        department: 'Công nghệ thông tin',
        groupIds: [1, 3],
      },
    ])
  } finally {
    apiClient.post = originalPost
  }
})

test('notifications map invitation_status from notification API', async () => {
  const originalGet = apiClient.get
  apiClient.get = async (path, options) => {
    assert.equal(path, '/notifications.php')
    assert.deepEqual(options.params, { action: 'notifications', limit: 50 })
    return {
      data: {
        data: [
          {
            id: '55',
            type: 'team_invitation',
            title: 'Bạn nhận được lời mời vào nhóm',
            body: 'Nhóm N01 - Nhóm EduProjectHub mời bạn tham gia nhóm.',
            entity_type: 'team_invitation',
            entity_id: '7',
            invitation_status: 'pending',
            is_read: '0',
            created_at: '2026-12-17 12:00:00',
          },
        ],
      },
    }
  }
  try {
    const items = await notificationApi.list()
    assert.equal(items.length, 1)
    assert.equal(items[0].type, 'team_invitation')
    assert.equal(items[0].invitationStatus, 'pending')
    assert.equal(items[0].isRead, false)
  } finally {
    apiClient.get = originalGet
  }
})

test('addMockTeamInvitationNotification creates an unread team_invitation entry', () => {
  const entry = addMockTeamInvitationNotification({
    invitedUserId: 8,
    invitationId: 99,
    groupCode: 'N02',
    groupName: 'Nhóm Thư viện số',
    leaderName: 'Võ Thanh Hà',
    actorId: 6,
    message: 'Tham gia cùng nhóm nhé',
  })
  assert.equal(entry.user_id, 8)
  assert.equal(entry.type, 'team_invitation')
  assert.equal(entry.entity_type, 'team_invitation')
  assert.equal(entry.entity_id, 99)
  assert.equal(entry.is_read, 0)
  assert.match(entry.body, /N02 - Nhóm Thư viện số/)
  assert.match(entry.body, /Tham gia cùng nhóm nhé/)
})

test('resolveMockTeamStatus transitions forming group to active after 2 days', () => {
  const createdAt = Date.parse('2026-12-10T10:00:00Z')
  const beforeTwoDays = {
    status: 'forming',
    createdAt: new Date(createdAt).toISOString(),
  }
  assert.equal(
    resolveMockTeamStatus(beforeTwoDays, createdAt + 47 * 60 * 60 * 1000),
    'forming',
  )
  assert.equal(
    resolveMockTeamStatus(beforeTwoDays, createdAt + 48 * 60 * 60 * 1000),
    'active',
  )
  assert.equal(beforeTwoDays.status, 'active')
})
