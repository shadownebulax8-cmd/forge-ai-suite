import { NavLink, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

const tools = [
  { to: '/', label: 'Dashboard', icon: '◆' },
  { to: '/blog', label: 'Blog Writer', icon: '✎' },
  { to: '/email', label: 'Email Writer', icon: '✉' },
  { to: '/captions', label: 'Social Captions', icon: '#' },
  { to: '/summarize', label: 'Summarizer', icon: '⇲' },
  { to: '/chat', label: 'Chat Assistant', icon: '◐' },
]

export default function Shell({ children }) {
  const navigate = useNavigate()

  function logout() {
    api.clearToken()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex bg-paper text-ink font-body">
      <aside className="w-60 border-r border-line flex flex-col py-6 px-4">
        <div className="font-display text-2xl font-semibold mb-8 px-2">Forge</div>
        <nav className="flex-1 flex flex-col gap-1">
          {tools.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive ? 'bg-clay text-paper' : 'hover:bg-line text-ink/80'
                }`
              }
            >
              <span className="font-mono text-xs w-4">{t.icon}</span>
              {t.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={logout}
          className="mt-4 text-sm text-ink/50 hover:text-clay text-left px-3 py-2"
        >
          Sign out
        </button>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-8 py-10">{children}</div>
      </main>
    </div>
  )
}
