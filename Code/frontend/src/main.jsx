import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/inter/wght-italic.css'
import { AuthProvider } from './contexts/AuthContext.jsx'
import App from './App.jsx'
import './styles/tokens.css'
import './styles/global.css'
import './styles/interface-consistency.css'
import './styles/app-shell.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter
      basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}
    >
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
