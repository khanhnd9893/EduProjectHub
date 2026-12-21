import { useEffect, useMemo, useState } from 'react'
import PageHeading from '../../components/PageHeading.jsx'
import { useAuth } from '../../contexts/useAuth.js'
import usersApi from '../../api/usersApi.js'
import { isStudentRole } from '../../utils/roles.js'
import './users.css'

const roleLabels = {
  ADMIN: 'Quản trị viên',
  STUDENT: 'Sinh viên',
  TEAM_LEADER: 'Trưởng nhóm',
  LECTURER: 'Giảng viên',
  TRAINING_MANAGER: 'Người đào tạo',
}
const statusLabels = {
  active: 'Đang hoạt động',
  locked: 'Đã khóa',
  inactive: 'Đã vô hiệu hóa',
}
const emptyForm = {
  username: '',
  fullName: '',
  email: '',
  phone: '',
  department: '',
  studentCode: '',
  role: 'STUDENT',
  accountStatus: 'active',
  password: '',
  confirmPassword: '',
}

function UsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingUser, setEditingUser] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [statusTarget, setStatusTarget] = useState(null)
  const [resetTarget, setResetTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [resettingUserId, setResettingUserId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [temporaryPassword, setTemporaryPassword] = useState('')

  useEffect(() => {
    usersApi
      .listUsers()
      .then(setUsers)
      .catch((loadError) => setError(getListErrorMessage(loadError)))
      .finally(() => setIsLoading(false))
  }, [])

  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return users.filter((user) => {
      const matchesQuery =
        !normalizedQuery ||
        [user.username, user.fullName, user.email].some((value) =>
          (value ?? '').toLowerCase().includes(normalizedQuery),
        )
      return (
        matchesQuery &&
        (roleFilter === 'all' || user.role === roleFilter) &&
        (statusFilter === 'all' || user.accountStatus === statusFilter)
      )
    })
  }, [query, roleFilter, statusFilter, users])

  function openCreateForm() {
    setEditingUser(null)
    setForm({ ...emptyForm })
    setIsFormOpen(true)
    setError('')
    setSuccess('')
    setTemporaryPassword('')
  }

  function openEditForm(user) {
    setEditingUser(user)
    setForm({
      ...emptyForm,
      ...user,
      phone: user.phone ?? '',
      department: user.department ?? '',
      studentCode: user.studentCode ?? '',
    })
    setIsFormOpen(true)
    setError('')
    setSuccess('')
    setTemporaryPassword('')
  }

  function closeForm() {
    setIsFormOpen(false)
    setEditingUser(null)
    setForm({ ...emptyForm })
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'role' && !isStudentRole(value) ? { studentCode: '' } : {}),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setTemporaryPassword('')
    if (!editingUser && (!form.password || form.password.length < 8)) {
      setError('Mật khẩu phải có ít nhất 8 ký tự.')
      return
    }
    if (!editingUser && form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }
    if (isStudentRole(form.role) && !form.studentCode?.trim()) {
      setError('Sinh viên và trưởng nhóm phải có mã sinh viên.')
      return
    }
    setIsSaving(true)
    try {
      const saved = editingUser
        ? await usersApi.updateUser(editingUser.id, form)
        : await usersApi.createUser(form)
      const { temporaryPassword, ...savedUser } = saved
      if (temporaryPassword) {
        setTemporaryPassword(`${savedUser.username}: ${temporaryPassword}`)
      }
      setUsers((current) =>
        editingUser
          ? current.map((user) => (user.id === savedUser.id ? savedUser : user))
          : [...current, savedUser],
      )
      setIsFormOpen(false)
      setEditingUser(null)
      setForm({ ...emptyForm })
      setSuccess(editingUser ? 'Đã cập nhật tài khoản.' : 'Đã tạo tài khoản.')
    } catch (saveError) {
      setError(saveError.message || 'Không thể lưu tài khoản.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleStatusChange() {
    if (!statusTarget) return
    setError('')
    setSuccess('')
    setIsSaving(true)
    const nextStatus = statusTarget.accountStatus === 'active' ? 'locked' : 'active'
    if (
      Number(statusTarget.id) === Number(currentUser?.id) &&
      nextStatus !== 'active'
    ) {
      setError('Không thể khóa hoặc vô hiệu hóa chính tài khoản đang đăng nhập.')
      setIsSaving(false)
      setStatusTarget(null)
      return
    }
    try {
      const saved = await usersApi.updateStatus(statusTarget.id, nextStatus)
      setUsers((current) => current.map((user) => (user.id === saved.id ? saved : user)))
      setSuccess(nextStatus === 'locked' ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.')
    } catch (statusError) {
      setError(statusError.message || 'Không thể đổi trạng thái tài khoản.')
    } finally {
      setIsSaving(false)
      setStatusTarget(null)
    }
  }

  async function handleResetPassword(user) {
    if (!user) return
    setError('')
    setSuccess('')
    setTemporaryPassword('')
    setResettingUserId(user.id)
    try {
      const result = await usersApi.resetPassword(user.id)
      const recipientEmail = result.email || user.email
      const passwordLabel = result.temporaryPassword || ''
      setTemporaryPassword(passwordLabel ? `${user.username}: ${passwordLabel}` : '')
      if (result.emailSent) {
        setSuccess(
          `Đã reset mật khẩu cho ${user.username} (mật khẩu mới: ${passwordLabel}) và gửi qua email tới ${recipientEmail}.`,
        )
      } else {
        setError(
          `Đã reset mật khẩu cho ${user.username}. Mật khẩu mới: ${passwordLabel} — chưa gửi được email tới ${recipientEmail} (${result.emailError || 'chưa cấu hình dịch vụ gửi email'}).`,
        )
      }
    } catch (resetError) {
      setError(resetError.message || 'Không thể reset mật khẩu.')
    } finally {
      setResettingUserId(null)
      setResetTarget(null)
    }
  }

  async function handleDeleteUser() {
    if (!deleteTarget) return

    setError('')
    setSuccess('')
    setIsSaving(true)
    try {
      await usersApi.deleteUser(deleteTarget.id)
      setUsers((current) =>
        current.filter((user) => user.id !== deleteTarget.id),
      )
      setSuccess(`Đã xóa tài khoản ${deleteTarget.username}.`)
    } catch (deleteError) {
      setError(deleteError.message || 'Không thể xóa tài khoản.')
    } finally {
      setIsSaving(false)
      setDeleteTarget(null)
    }
  }

  return (
    <section className="dashboard-page">
      <PageHeading eyebrow="Quản trị" title="Quản lý tài khoản" description="Tạo và quản lý tài khoản người dùng." status="Chỉ ADMIN" />
      {error && <p className="alert-error" role="alert">{error}</p>}
      {success && <p className="success-message" role="status">{success}</p>}
      {temporaryPassword && (
        <p className="users-one-time-password" role="status">
          Mật khẩu tạm thời (chỉ hiển thị lần này): <strong>{temporaryPassword}</strong>
        </p>
      )}
      <button type="button" onClick={openCreateForm}>Thêm tài khoản</button>
      {isFormOpen && (
        <form className="workspace-panel data-form users-form" onSubmit={handleSubmit}>
          <div className="users-form-heading">
            <h2>{editingUser ? 'Chỉnh sửa tài khoản' : 'Tạo tài khoản'}</h2>
            <button className="button-secondary" type="button" onClick={closeForm}>Đóng</button>
          </div>
          <div className="form-grid">
            <label className="field-control">Username<input name="username" value={form.username} onChange={handleChange} required /></label>
            <label className="field-control">Họ và tên<input name="fullName" value={form.fullName} onChange={handleChange} required /></label>
            <label className="field-control">Email<input name="email" type="email" value={form.email} onChange={handleChange} required /></label>
            <label className="field-control">Số điện thoại<input name="phone" value={form.phone} onChange={handleChange} /></label>
            <label className="field-control">Khoa / đơn vị<input name="department" value={form.department} onChange={handleChange} /></label>
            {isStudentRole(form.role) && (
              <label className="field-control">Mã sinh viên<input name="studentCode" value={form.studentCode} onChange={handleChange} required /></label>
            )}
            <label className="field-control">Vai trò<select name="role" value={form.role} onChange={handleChange}>{Object.entries(roleLabels).filter(([value]) => editingUser || value !== 'TEAM_LEADER').map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            {!editingUser && (
              <>
                <label className="field-control">Mật khẩu ban đầu<input name="password" type="password" value={form.password} onChange={handleChange} minLength={8} autoComplete="new-password" required /></label>
                <label className="field-control">Nhập lại mật khẩu<input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} minLength={8} autoComplete="new-password" required /></label>
              </>
            )}
            {editingUser && <label className="field-control">Trạng thái<select name="accountStatus" value={form.accountStatus} onChange={handleChange}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
          </div>
          <button type="submit" disabled={isSaving}>{isSaving ? 'Đang lưu...' : 'Lưu tài khoản'}</button>
        </form>
      )}
      <div className="users-toolbar">
        <label className="field-control">Tìm kiếm<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Username, họ tên, email" /></label>
        <label className="field-control">Vai trò<select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="all">Tất cả</option>{Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="field-control">Trạng thái<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">Tất cả</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>
      {isLoading ? <p role="status">Đang tải tài khoản...</p> : (
        <section className="workspace-panel users-table-wrapper">
          <table className="users-table">
            <thead><tr><th>Tài khoản</th><th>Họ tên</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>{visibleUsers.map((user) => (
              <tr key={user.id}>
                <td>{user.username}<br /><span className="muted">{user.email}</span></td>
                <td>{user.fullName}</td>
                <td>{roleLabels[user.role]}</td>
                <td>{statusLabels[user.accountStatus]}</td>
                <td><div className="users-actions">
                  <button className="button-secondary" type="button" onClick={() => openEditForm(user)}>Sửa</button>
                  <button className="button-secondary" type="button" onClick={() => setStatusTarget(user)}>{user.accountStatus === 'active' ? 'Khóa' : 'Mở khóa'}</button>
                  <button
                    className="button-secondary"
                    disabled={resettingUserId === user.id}
                    type="button"
                    onClick={() => setResetTarget(user)}
                  >
                    {resettingUserId === user.id ? 'Đang gửi...' : 'Reset mật khẩu'}
                  </button>
                  {Number(user.id) !== Number(currentUser?.id) && (
                    <button
                      className="button-secondary"
                      type="button"
                      onClick={() => setDeleteTarget(user)}
                    >
                      Xóa
                    </button>
                  )}
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </section>
      )}
      {statusTarget && (
        <UsersConfirmModal
          titleId="user-status-title"
          title={statusTarget.accountStatus === 'active' ? 'Khóa tài khoản?' : 'Mở khóa tài khoản?'}
          confirmLabel={isSaving ? 'Đang lưu...' : 'Xác nhận'}
          isBusy={isSaving}
          onCancel={() => setStatusTarget(null)}
          onConfirm={handleStatusChange}
        >
          <p>Bạn có chắc muốn thay đổi trạng thái tài khoản <strong>{statusTarget.username}</strong> không?</p>
        </UsersConfirmModal>
      )}
      {resetTarget && (
        <UsersConfirmModal
          titleId="user-reset-title"
          title="Reset mật khẩu?"
          confirmLabel={resettingUserId === resetTarget.id ? 'Đang gửi...' : 'Reset mật khẩu'}
          isBusy={resettingUserId === resetTarget.id}
          onCancel={() => setResetTarget(null)}
          onConfirm={() => handleResetPassword(resetTarget)}
        >
          <p>
            Bạn có chắc muốn reset mật khẩu cho tài khoản <strong>{resetTarget.username}</strong> ({resetTarget.fullName})?
          </p>
          <p className="muted">
            Hệ thống sẽ tạo mật khẩu tạm thời mới và gửi qua email tới {resetTarget.email}.
          </p>
        </UsersConfirmModal>
      )}
      {deleteTarget && (
        <UsersConfirmModal
          titleId="user-delete-title"
          title="Xóa tài khoản?"
          confirmLabel={isSaving ? 'Đang xóa...' : 'Xóa tài khoản'}
          isBusy={isSaving}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteUser}
        >
          <p>
            Bạn có chắc muốn xóa tài khoản <strong>{deleteTarget.username}</strong> ({deleteTarget.fullName})?
            Thao tác này không thể hoàn tác.
          </p>
          <p className="muted">
            Tài khoản có dữ liệu liên quan sẽ không bị xóa để bảo vệ lịch sử hệ thống.
          </p>
        </UsersConfirmModal>
      )}
    </section>
  )
}

function UsersConfirmModal({
  titleId,
  title,
  confirmLabel,
  isBusy,
  onCancel,
  onConfirm,
  children,
}) {
  return (
    <div className="users-modal-backdrop" role="presentation">
      <section className="workspace-panel users-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>{title}</h2>
        {children}
        <div className="users-modal-actions">
          <button className="button-secondary" type="button" disabled={isBusy} onClick={onCancel}>Hủy</button>
          <button type="button" disabled={isBusy} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}

function getListErrorMessage(error) {
  const status = error?.cause?.response?.status
  if (status === 401) {
    return 'Phiên đăng nhập không còn hợp lệ, vui lòng đăng nhập lại.'
  }
  if (status === 403) {
    return 'Bạn không có quyền xem danh sách tài khoản.'
  }
  if (!error?.cause?.response) {
    return 'Không kết nối được máy chủ.'
  }
  return error.message || 'Không thể tải tài khoản.'
}

export default UsersPage
