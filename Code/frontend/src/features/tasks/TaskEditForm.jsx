import { useState } from 'react'
import taskApi from '../../api/taskApi.js'

// Ô datetime-local cần dạng "YYYY-MM-DDTHH:MM", còn API trả "YYYY-MM-DD HH:MM:SS".
function toDateTimeInput(value) {
  return value ? value.replace(' ', 'T').slice(0, 16) : ''
}

// Trưởng nhóm hoặc giảng viên được phân công sửa nhiệm vụ ngay trong thẻ nhiệm vụ.
function TaskEditForm({ task, members, onCancel, onSaved }) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [priority, setPriority] = useState(task.priority || 'normal')
  const [dueAt, setDueAt] = useState(toDateTimeInput(task.dueAt))
  const [assignedTo, setAssignedTo] = useState(task.assignedTo ? String(task.assignedTo) : '')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim()) {
      setError('Tên nhiệm vụ không được để trống.')
      return
    }

    setError('')
    setIsSaving(true)
    try {
      await taskApi.updateTask(task.id, {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        dueAt: dueAt || null,
        assignedTo: assignedTo ? Number(assignedTo) : null,
      })
      await onSaved()
    } catch (saveError) {
      setError(saveError.message || 'Không thể cập nhật nhiệm vụ.')
      setIsSaving(false)
    }
  }

  return (
    <form className="data-form task-edit-form" onSubmit={handleSubmit}>
      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}
      <label className="field-control">
        Tên nhiệm vụ
        <input
          maxLength={200}
          onChange={(event) => setTitle(event.target.value)}
          required
          value={title}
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
      <div className="form-grid">
        <label className="field-control">
          Mức ưu tiên
          <select onChange={(event) => setPriority(event.target.value)} value={priority}>
            <option value="high">Ưu tiên cao</option>
            <option value="normal">Ưu tiên thường</option>
            <option value="low">Ưu tiên thấp</option>
          </select>
        </label>
        <label className="field-control">
          Hạn hoàn thành
          <input
            onChange={(event) => setDueAt(event.target.value)}
            type="datetime-local"
            value={dueAt}
          />
        </label>
        <label className="field-control">
          Giao cho
          <select onChange={(event) => setAssignedTo(event.target.value)} value={assignedTo}>
            <option value="">Chưa phân công</option>
            {members.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.fullName}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="task-edit-actions">
        <button disabled={isSaving} type="submit">
          {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
        <button className="button-secondary" disabled={isSaving} onClick={onCancel} type="button">
          Hủy
        </button>
      </div>
    </form>
  )
}

export default TaskEditForm
