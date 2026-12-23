import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ChatbotPage from './ChatbotPage.jsx'

function ChatbotWidget() {
  const location = useLocation()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)
  const [handledLegacyKey, setHandledLegacyKey] = useState(null)
  const launcherRef = useRef(null)
  const closeRef = useRef(null)

  if (location.state?.openChatbot && handledLegacyKey !== location.key) {
    setHandledLegacyKey(location.key)
    setHasOpened(true)
    setIsOpen(true)
  }

  useEffect(() => {
    if (!location.state?.openChatbot) return

    const state = { ...location.state }
    delete state.openChatbot
    navigate(`${location.pathname}${location.search}${location.hash}`, {
      replace: true,
      state,
    })
  }, [location, navigate])

  function openChat() {
    setHasOpened(true)
    setIsOpen(true)
  }

  function closeChat() {
    setIsOpen(false)
    launcherRef.current?.focus()
  }

  useEffect(() => {
    if (isOpen) closeRef.current?.focus()
  }, [isOpen])

  return (
    <div className="chatbot-widget" onKeyDown={(event) => {
      if (event.key === 'Escape' && isOpen) {
        event.stopPropagation()
        closeChat()
      }
    }}>
      {hasOpened && (
        <section id="chatbot-widget-panel" className="chatbot-widget-panel" aria-label="Trợ lý chatbot" hidden={!isOpen}>
          <header className="chatbot-widget-header">
            <div className="chatbot-widget-brand">
              <span className="chatbot-widget-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 11a7.5 7.5 0 0 1-7.5 7.5c-1 0-2-.2-3-.6L5 19l1.2-3.5A7.5 7.5 0 1 1 20 11Z" />
                  <path d="M9 11h.01M12.5 11h.01M16 11h.01" strokeWidth="2.7" />
                </svg>
              </span>
              <div>
                <strong>Trợ lý EduProjectHub</strong>
                <p>Hỗ trợ đồ án của bạn</p>
              </div>
            </div>
            <button ref={closeRef} type="button" className="chatbot-widget-close" aria-label="Đóng chatbot" onClick={closeChat}>×</button>
          </header>
          <ChatbotPage />
        </section>
      )}
      <button ref={launcherRef} type="button" className="chatbot-widget-launcher"
        aria-label={isOpen ? 'Thu nhỏ chatbot' : 'Mở chatbot'} aria-expanded={isOpen}
        aria-controls={hasOpened ? 'chatbot-widget-panel' : undefined}
        onClick={isOpen ? closeChat : openChat}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9.2 9.2 0 0 1-3.5-.7L4 21l1.5-4A8.5 8.5 0 1 1 21 11.5Z" />
          <circle className="chatbot-widget-dot" cx="8" cy="11.5" r="1" fill="currentColor" stroke="none" />
          <circle className="chatbot-widget-dot" cx="12.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
          <circle className="chatbot-widget-dot" cx="17" cy="11.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </button>
    </div>
  )
}

export default ChatbotWidget
