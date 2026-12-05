import { useState } from 'react'
import teamApi from '../../api/teamApi.js'

// Sinh viên chưa có nhóm nhập mã nhóm do trưởng nhóm cung cấp để gửi yêu cầu tham gia.
function JoinByCodePanel() {
  const [groupCode, setGroupCode] = useState('')
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const code = groupCode.trim()
    if (!code) {
      return
    }

    setError('')
    setSuccess('')
    setIsSending(true)
    try {
      await teamApi.sendJoinRequestByCode(code, { message: message.trim() })
      setSuccess(`Đã gửi yêu cầu tham gia nhóm ${code}. Vui lòng chờ trưởng nhóm duyệt.`)
      setGroupCode('')
      setMessage('')
    } catch (sendError) {
      setError(sendError.message || 'Không thể gửi yêu cầu tham gia nhóm.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <form className="workspace-panel data-form teams-message" onSubmit={handleSubmit}>
      <h2>Tham gia nhóm có sẵn</h2>
      <p className="muted">
        Nhập mã nhóm do trưởng nhóm cung cấp. Bạn sẽ vào nhóm sau khi trưởng nhóm duyệt yêu cầu.
      </p>
      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="success-message" role="status">
          {success}
        </p>
      )}
      <label className="field-control">
        Mã nhóm
        <input
          maxLength={30}
          onChange={(event) => setGroupCode(event.target.value)}
          placeholder="VD: N01"
          required
          value={groupCode}
        />
      </label>
      <label className="field-control">
        Lời nhắn (không bắt buộc)
        <textarea
          maxLength={500}
          onChange={(event) => setMessage(event.target.value)}
          rows="2"
          value={message}
        />
      </label>
      <button disabled={isSending} type="submit">
        {isSending ? 'Đang gửi...' : 'Gửi yêu cầu tham gia'}
      </button>
    </form>
  )
}

export default JoinByCodePanel
