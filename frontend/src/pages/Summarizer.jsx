import { useState } from 'react'
import { api } from '../api.js'
import OutputPanel from '../components/OutputPanel.jsx'

export default function Summarizer() {
  const [text, setText] = useState('')
  const [length, setLength] = useState('short')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generate(e) {
    e.preventDefault()
    setError('')
    setResult('')
    setLoading(true)
    try {
      const data = await api.summarizer({ text, length })
      setResult(data.result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Summarizer</h1>
      <p className="text-ink/60 text-sm mb-6">Paste any text, get the key points.</p>

      <form onSubmit={generate} className="space-y-4 mb-6">
        <div>
          <label className="block text-xs text-ink/60 mb-1">Text to summarize</label>
          <textarea
            required
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
          />
        </div>

        <div>
          <label className="block text-xs text-ink/60 mb-1">Format</label>
          <select
            value={length}
            onChange={(e) => setLength(e.target.value)}
            className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm"
          >
            <option value="short">Short (2-3 sentences)</option>
            <option value="bullets">Bullet points</option>
            <option value="detailed">Detailed paragraph</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-clay text-paper px-5 py-2 rounded-sm text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Summarizing…' : 'Summarize'}
        </button>
      </form>

      <OutputPanel result={result} loading={loading} error={error} />
    </div>
  )
}
