import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
after(() => vite.close())
const { default: MainLayout } = await vite.ssrLoadModule('/src/layouts/MainLayout.jsx')
const { default: ChatbotWidget } = await vite.ssrLoadModule('/src/features/chatbot/ChatbotWidget.jsx')
const { findSuggestedFaqs } = await vite.ssrLoadModule('/src/features/chatbot/faqSuggestions.js')
const { AuthContext } = await vite.ssrLoadModule('/src/contexts/authContext.js')

test('authenticated layout provides a collapsed chatbot instead of a menu link', () => {
  const html = renderToStaticMarkup(
    React.createElement(MemoryRouter, null,
      React.createElement(AuthContext.Provider, {
        value: { user: { id: 1 }, role: 'STUDENT', logout() {} },
      }, React.createElement(MainLayout))),
  )
  assert.match(html, /aria-label="Mở chatbot" aria-expanded="false"/)
  assert.doesNotMatch(html, /href="\/chatbot"/)
  assert.doesNotMatch(html, /aria-label="Trợ lý chatbot"/)
})

test('old chatbot links open the floating widget', () => {
  const html = renderToStaticMarkup(
    React.createElement(MemoryRouter, {
      initialEntries: [{ pathname: '/dashboard', state: { openChatbot: true } }],
    }, React.createElement(ChatbotWidget)),
  )
  assert.match(html, /aria-label="Trợ lý chatbot"/)
  assert.match(html, /aria-label="Thu nhỏ chatbot" aria-expanded="true"/)
})

test('FAQ suggestions appear only for matching typed words', () => {
  const faqs = [
    { id: 1, question: 'Tôi nộp báo cáo ở đâu?' },
    { id: 2, question: 'Làm sao để xem điểm đồ án?' },
    { id: 3, question: 'Làm sao để tham gia nhóm?' },
  ]
  assert.deepEqual(findSuggestedFaqs(faqs, ''), [])
  assert.deepEqual(findSuggestedFaqs(faqs, 'tôi muốn'), [])
  assert.deepEqual(findSuggestedFaqs(faqs, 'không liên quan'), [])
  assert.deepEqual(findSuggestedFaqs(faqs, 'BAO ca').map((faq) => faq.id), [1])
  assert.deepEqual(findSuggestedFaqs(faqs, 'cách xem điểm').map((faq) => faq.id), [2])
})
