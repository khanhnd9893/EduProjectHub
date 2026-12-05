import { useState } from 'react'
import reportApi from '../../api/reportApi.js'

function formatTime(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('vi-VN')
}

// Các phản hồi của sinh viên dưới một nhận xét; sinh viên trong nhóm được trả lời thêm.
function FeedbackReplies({ feedback, canReply, onReplied }) {
  const [content, setContent] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const replies = feedback.replies || []

  async function handleSubmit(event) {
    event.preventDefault()
    const text = content.trim()
    if (!text) {
      return
    }

    setError('')
    setIsSending(true)
    try {
      await reportApi.replyFeedback(feedback.id, { content: text })
      setContent('')
      await onReplied()
    } catch (replyError) {
      setError(replyError.message || 'Không thể gửi phản hồi.')
    } finally {
      setIsSending(false)
    }
  }

  if (replies.length === 0 && !canReply) {
    return null
  }

  return (
    <div className="feedback-replies">
      {replies.map((reply) => (
        <p className="feedback-reply" key={reply.id}>
          <strong>{reply.studentName}</strong>
          <span className="muted"> · {formatTime(reply.createdAt)}</span>
          <br />
          {reply.content}
        </p>
      ))}
      {canReply && (
        <form className="feedback-reply-form" onSubmit={handleSubmit}>
          {error && (
            <p className="alert-error" role="alert">
              {error}
            </p>
          )}
          <label className="field-control">
            Phản hồi lại giảng viên
            <textarea
              maxLength={5000}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Giải trình hoặc hỏi thêm về nhận xét..."
              rows="2"
              value={content}
            />
          </label>
          <button disabled={isSending || !content.trim()} type="submit">
            {isSending ? 'Đang gửi...' : 'Gửi phản hồi'}
          </button>
        </form>
      )}
    </div>
  )
}

export default FeedbackReplies
