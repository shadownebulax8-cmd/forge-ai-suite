import { useState } from 'react'
import { api } from '../api.js'
import OutputPanel from '../components/OutputPanel.jsx'

export default function BlogWriter() {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('professional')
  const [length, setLength] = useState('medium')
  const [keywords, setKeywords] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generate(e) {
    e.preventDefault()
    setError('')
    setResult('')
    setLoading(true)
    try {
      const data = await api.blogWriter({ topic, tone, length, keywords })
      setResult(data.result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Blog Writer</h1>
      <p className="text-ink/60 text-sm mb-6">Give it a topic, get a finished article.</p>

      <form onSubmit={generate} className="space-y-4 mb-6">
        <div>
          <label className="block text-xs text-ink/60 mb-1">Topic</label>
          <input
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Why small businesses should automate invoicing"
            className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-ink/60 mb-1">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm"
            >
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="persuasive">Persuasive</option>
              <option value="witty">Witty</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-ink/60 mb-1">Length</label>
            <select
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm"
            >
              <option value="short">Short (~350 words)</option>
              <option value="medium">Medium (~700 words)</option>
              <option value="long">Long (~1300 words)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-ink/60 mb-1">SEO keywords (optional)</label>
          <input
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="comma, separated, keywords"
            className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-clay text-paper px-5 py-2 rounded-sm text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Writing…' : 'Generate article'}
        </button>
      </form>

      <OutputPanel result={result} loading={loading} error={error} />
    </div>
  )
}
