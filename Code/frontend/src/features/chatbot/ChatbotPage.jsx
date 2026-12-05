import { useEffect, useRef, useState } from 'react'
import chatbotApi from '../../api/chatbotApi.js'
import { findSuggestedFaqs } from './faqSuggestions.js'

const GREETING =
  'Chào bạn. Mình có thể tra cứu đề tài, nhiệm vụ, hạn nộp và quy định của đợt đồ án. Bạn muốn hỏi gì?'
const DAY_MS = 24 * 60 * 60 * 1000

function formatTime(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
}

// Chia lịch sử theo mốc thời gian như wireframe FR07.2.
function groupSessions(sessions) {
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const groups = [
    { label: 'Hôm nay', items: [] },
    { label: '7 ngày qua', items: [] },
    { label: 'Cũ hơn', items: [] },
  ]

  for (const session of sessions) {
    const time = new Date(session.updatedAt ?? session.createdAt).getTime()
    if (time >= startOfToday.getTime()) {
      groups[0].items.push(session)
    } else if (time >= startOfToday.getTime() - 7 * DAY_MS) {
      groups[1].items.push(session)
    } else {
      groups[2].items.push(session)
    }
  }

  return groups.filter((group) => group.items.length > 0)
}

function ChatbotPage() {
  const [faqs, setFaqs] = useState([])
  const [sessions, setSessions] = useState([])
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [content, setContent] = useState('')
  const [pendingQuestion, setPendingQuestion] = useState('')
  const [searchText, setSearchText] = useState('')
  const [copiedMessageId, setCopiedMessageId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showHistory, setShowHistory] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const messagesRef = useRef(null)

  useEffect(() => {
    let active = true
    Promise.all([chatbotApi.listFaqs(), chatbotApi.listSessions()])
      .then(([faqList, sessionList]) => {
        if (active) {
          setFaqs(faqList)
          setSessions(sessionList)
          setSessionId(sessionList[0]?.id ?? null)
          setIsLoading(false)
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Không thể tải dữ liệu chatbot.')
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (sessionId === null) {
      return undefined
    }

    let active = true
    chatbotApi
      .listMessages(sessionId)
      .then((result) => {
        if (active) {
          setMessages(result)
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Không thể tải lịch sử hội thoại.')
        }
      })

    return () => {
      active = false
    }
  }, [sessionId])

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }, [messages, pendingQuestion])

  async function sendQuestion(question) {
    const message = question.trim()
    if (!message || pendingQuestion) {
      return
    }
    setError('')
    setPendingQuestion(message)
    setContent('')
    try {
      const result = await chatbotApi.sendMessage({ sessionId, content: message })
      setMessages((currentMessages) => [
        ...currentMessages,
        result.userMessage,
        result.assistantMessage,
      ])
      setSessionId(result.sessionId)
      setSessions(await chatbotApi.listSessions())
    } catch (sendError) {
      setContent(message)
      setError(sendError.message || 'Không thể gửi câu hỏi.')
    } finally {
      setPendingQuestion('')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendQuestion(content)
  }

  // Enter để gửi, Shift + Enter để xuống dòng.
  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      sendQuestion(content)
    }
  }

  function startNewConversation() {
    setSessionId(null)
    setMessages([])
    setError('')
    setShowHistory(false)
  }

  async function handleCopy(message) {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopiedMessageId(message.id)
    } catch {
      // Một số trình duyệt chặn Clipboard API; dùng ô ẩn để sao chép thay thế.
      const textarea = document.createElement('textarea')
      textarea.value = message.content
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      textarea.remove()
      if (copied) {
        setCopiedMessageId(message.id)
      } else {
        setError('Trình duyệt không cho phép sao chép tự động.')
      }
    }
  }

  async function handleMarkIncorrect(message) {
    setError('')
    try {
      await chatbotApi.markAnswerIncorrect(message.id)
      setMessages((currentMessages) =>
        currentMessages.map((entry) =>
          entry.id === message.id ? { ...entry, answerFeedback: 'incorrect' } : entry,
        ),
      )
    } catch (markError) {
      setError(markError.message || 'Không thể ghi nhận phản hồi về câu trả lời.')
    }
  }

  const suggestions = findSuggestedFaqs(faqs, content)
  const normalizedSearch = searchText.trim().toLowerCase()
  const sessionGroups = groupSessions(
    sessions.filter((session) =>
      (session.title || 'Hội thoại').toLowerCase().includes(normalizedSearch),
    ),
  )
  const isEmptyConversation = messages.length === 0 && !pendingQuestion

  return (
    <div className="chatbot-widget-body">
      {error && <p className="alert-error" role="alert">{error}</p>}
      {isLoading ? (
        <p role="status">Đang tải chatbot...</p>
      ) : (
        <>
          <div className="chatbot-widget-toolbar">
            <button className="chatbot-toolbar-button" type="button" onClick={() => setShowHistory((value) => !value)}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {showHistory ? <path d="m15 18-6-6 6-6" /> : <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>}
              </svg>
              {showHistory ? 'Quay lại chat' : 'Lịch sử hội thoại'}
            </button>
            <button className="chatbot-toolbar-button" type="button" onClick={startNewConversation} disabled={Boolean(pendingQuestion)}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Hội thoại mới
            </button>
          </div>
          <aside className="chatbot-sidebar" hidden={!showHistory}>
            <h2>Lịch sử hội thoại</h2>
            <div className="field-control">
              <input
                aria-label="Tìm trong hội thoại"
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Tìm trong hội thoại"
                type="search"
                value={searchText}
              />
            </div>
            {sessionGroups.length === 0 ? (
              <p className="muted">
                {sessions.length === 0
                  ? 'Chưa có hội thoại nào.'
                  : 'Không tìm thấy hội thoại phù hợp.'}
              </p>
            ) : (
              sessionGroups.map((group) => (
                <div className="chat-session-group" key={group.label}>
                  <p className="eyebrow">{group.label}</p>
                  <ul className="chat-session-list">
                    {group.items.map((session) => (
                      <li key={session.id}>
                        <button
                          className={session.id === sessionId ? 'is-selected' : ''}
                          disabled={Boolean(pendingQuestion)}
                          onClick={() => {
                            setSessionId(session.id)
                            setShowHistory(false)
                          }}
                          type="button"
                        >
                          {session.title || 'Hội thoại'}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </aside>
          <section className="chat-panel" hidden={showHistory}>
            {isEmptyConversation ? (
              <div className="chat-empty">
                <span className="chat-empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 11a7.5 7.5 0 0 1-7.5 7.5c-1 0-2-.2-3-.6L5 19l1.2-3.5A7.5 7.5 0 1 1 20 11Z" />
                    <path d="M9 11h.01M12.5 11h.01M16 11h.01" strokeWidth="2.7" />
                  </svg>
                </span>
                <h2>Bắt đầu cuộc trò chuyện</h2>
                <p className="muted">
                  Mình có thể hỗ trợ bạn về đề tài, nhiệm vụ, báo cáo và quy định đồ án.
                </p>
                <button
                  className="chat-start-button"
                  onClick={() => inputRef.current?.focus()}
                  type="button"
                >
                  Bắt đầu hội thoại
                </button>
              </div>
            ) : (
              <div className="chat-messages" aria-live="polite" ref={messagesRef}>
                <article className="chat-message from-assistant">
                  <p>{GREETING}</p>
                </article>
                {messages.map((message) => (
                  <article
                    className={`chat-message ${message.sender === 'user' ? 'from-user' : 'from-assistant'}`}
                    key={message.id}
                  >
                    <p>{message.content}</p>
                    <small>
                      {formatTime(message.createdAt)}
                      {message.sender !== 'user' && (
                        <button
                          className="chat-message-action"
                          onClick={() => handleCopy(message)}
                          type="button"
                        >
                          {copiedMessageId === message.id ? 'Đã sao chép' : 'Sao chép'}
                        </button>
                      )}
                      {message.sender !== 'user' && (
                        <button
                          className="chat-message-action"
                          disabled={message.answerFeedback === 'incorrect'}
                          onClick={() => handleMarkIncorrect(message)}
                          type="button"
                        >
                          {message.answerFeedback === 'incorrect'
                            ? 'Đã báo chưa đúng'
                            : 'Câu trả lời chưa đúng'}
                        </button>
                      )}
                    </small>
                  </article>
                ))}
                {pendingQuestion && (
                  <>
                    <article className="chat-message from-user">
                      <p>{pendingQuestion}</p>
                    </article>
                    <article
                      aria-label="Trợ lý đang trả lời"
                      className="chat-message from-assistant chat-typing"
                    >
                      <span />
                      <span />
                      <span />
                    </article>
                  </>
                )}
              </div>
            )}
            <form className="chat-form" onSubmit={handleSubmit}>
              {suggestions.length > 0 && !pendingQuestion && (
                <div className="chat-suggestions" aria-label="Câu hỏi gợi ý">
                  {suggestions.map((faq) => (
                    <button
                      disabled={Boolean(pendingQuestion)}
                      key={faq.id}
                      onClick={() => sendQuestion(faq.question)}
                      type="button"
                    >
                      {faq.question}
                    </button>
                  ))}
                </div>
              )}
              <div className="chat-compose">
                <label className="chat-compose-field">
                  <span className="sr-only">Câu hỏi</span>
                  <textarea
                    onChange={(event) => setContent(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Nhập câu hỏi của bạn..."
                    ref={inputRef}
                    required
                    rows="1"
                    value={content}
                  />
                </label>
                <button className="chat-send" aria-label={pendingQuestion ? 'Đang gửi...' : 'Gửi câu hỏi'}
                  disabled={Boolean(pendingQuestion)} type="submit">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />
                  </svg>
                </button>
              </div>
            </form>
          </section>
        </>
      )}
    </div>
  )
}

export default ChatbotPage
