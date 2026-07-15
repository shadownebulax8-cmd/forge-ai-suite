import { useState } from 'react'
import { api } from '../api.js'
import OutputPanel from '../components/OutputPanel.jsx'

export default function EmailWriter() {
  const [mode, setMode] = useState('compose')
  const [context, setContext] = useState('')
  const [goal, setGoal] = useState('')
  const [tone, setTone] = useState('professional')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generate(e) {
    e.preventDefault()
    setError('')
    setResult('')
    setLoading(true)
    try {
      const data = await api.emailWriter({ mode, context, goal, tone })
      setResult(data.result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Email Writer</h1>
      <p className="text-ink/60 text-sm mb-6">Compose a new email or draft a reply.</p>

      <form onSubmit={generate} className="space-y-4 mb-6">
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            onClick={() => setMode('compose')}
            className={`flex-1 py-2 rounded-sm border ${mode === 'compose' ? 'border-clay text-clay' : 'border-line text-ink/50'}`}
          >
            Compose new
          </button>
          <button
            type="button"
            onClick={() => setMode('reply')}
            className={`flex-1 py-2 rounded-sm border ${mode === 'reply' ? 'border-clay text-clay' : 'border-line text-ink/50'}`}
          >
            Reply to email
          </button>
        </div>

        <div>
          <label className="block text-xs text-ink/60 mb-1">
            {mode === 'reply' ? 'Paste the email you\'re replying to' : 'What is this email about?'}
          </label>
          <textarea
            required
            rows={5}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
          />
        </div>

        <div>
          <label className="block text-xs text-ink/60 mb-1">Goal (optional)</label>
          <input
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g. politely push back the deadline by a week"
            className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
          />
        </div>

        <div>
          <label className="block text-xs text-ink/60 mb-1">Tone</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm"
          >
            <option value="professional">Professional</option>
            <option value="friendly">Friendly</option>
            <option value="firm">Firm</option>
            <option value="apologetic">Apologetic</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-clay text-paper px-5 py-2 rounded-sm text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Writing…' : 'Generate email'}
        </button>
      </form>

      <OutputPanel result={result} loading={loading} error={error} />
    </div>
  )
}
