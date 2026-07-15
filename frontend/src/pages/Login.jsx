import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Login() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const fn = mode === 'login' ? api.login : api.signup
      const data = await fn(email, password)
      api.setToken(data.token)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="font-display text-3xl font-semibold text-center mb-1">Forge</div>
        <p className="text-center text-ink/60 text-sm mb-8">AI tools that do the writing for you</p>

        <form onSubmit={submit} className="border border-line rounded-md p-6 bg-white/40">
          <div className="flex gap-2 mb-6 text-sm">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-sm border ${mode === 'login' ? 'border-clay text-clay' : 'border-line text-ink/50'}`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 py-2 rounded-sm border ${mode === 'signup' ? 'border-clay text-clay' : 'border-line text-ink/50'}`}
            >
              Sign up
            </button>
          </div>

          <label className="block text-xs text-ink/60 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
            placeholder="you@example.com"
          />

          <label className="block text-xs text-ink/60 mb-1">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-4 px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
            placeholder="••••••••"
          />

          {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-clay text-paper py-2 rounded-sm text-sm font-medium disabled:opacity-50"
          >
            {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  )
}
