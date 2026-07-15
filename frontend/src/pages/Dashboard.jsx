import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

const cards = [
  { to: '/blog', label: 'Blog Writer', desc: 'Full articles from a topic and tone.' },
  { to: '/email', label: 'Email Writer', desc: 'Compose or reply, in any tone.' },
  { to: '/captions', label: 'Social Captions', desc: 'Platform-ready caption variations.' },
  { to: '/summarize', label: 'Summarizer', desc: 'Long text, distilled.' },
  { to: '/chat', label: 'Chat Assistant', desc: 'Ask anything, freeform.' },
]

export default function Dashboard() {
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    api.me().then(setProfile).catch(() => {})
  }, [])

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold mb-1">Welcome back</h1>
      <p className="text-ink/60 text-sm mb-8">
        {profile ? `${profile.email} · ${profile.plan} plan` : 'Loading…'}
        {profile?.daily_limit && (
          <> · {profile.used_today}/{profile.daily_limit} generations used today</>
        )}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="border border-line rounded-md p-5 bg-white/40 hover:border-clay transition-colors"
          >
            <div className="font-display text-lg font-semibold mb-1">{c.label}</div>
            <div className="text-sm text-ink/60">{c.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
