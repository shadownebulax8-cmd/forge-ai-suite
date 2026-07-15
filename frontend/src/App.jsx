import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import BlogWriter from './pages/BlogWriter.jsx'
import EmailWriter from './pages/EmailWriter.jsx'
import SocialCaptions from './pages/SocialCaptions.jsx'
import Summarizer from './pages/Summarizer.jsx'
import Chat from './pages/Chat.jsx'
import Shell from './components/Shell.jsx'
import { api } from './api.js'

function RequireAuth({ children }) {
  const [checked, setChecked] = useState(false)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    if (!api.getToken()) {
      setChecked(true)
      return
    }
    api.me()
      .then(() => setOk(true))
      .catch(() => api.clearToken())
      .finally(() => setChecked(true))
  }, [])

  if (!checked) return null
  if (!ok) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <Shell>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/blog" element={<BlogWriter />} />
                <Route path="/email" element={<EmailWriter />} />
                <Route path="/captions" element={<SocialCaptions />} />
                <Route path="/summarize" element={<Summarizer />} />
                <Route path="/chat" element={<Chat />} />
              </Routes>
            </Shell>
          </RequireAuth>
        }
      />
    </Routes>
  )
}
