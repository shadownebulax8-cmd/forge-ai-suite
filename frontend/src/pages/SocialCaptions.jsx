import { useState } from 'react'
import { api } from '../api.js'
import OutputPanel from '../components/OutputPanel.jsx'

export default function SocialCaptions() {
  const [description, setDescription] = useState('')
  const [platform, setPlatform] = useState('instagram')
  const [style, setStyle] = useState('engaging')
  const [count, setCount] = useState(3)
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generate(e) {
    e.preventDefault()
    setError('')
    setResult('')
    setLoading(true)
    try {
      const data = await api.socialCaptions({ description, platform, style, count: Number(count) })
      setResult(data.result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Social Captions</h1>
      <p className="text-ink/60 text-sm mb-6">Describe the post, get platform-ready captions.</p>

      <form onSubmit={generate} className="space-y-4 mb-6">
        <div>
          <label className="block text-xs text-ink/60 mb-1">What's the post about?</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. a photo of our new matcha latte launch"
            className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-ink/60 mb-1">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm"
            >
              <option value="instagram">Instagram</option>
              <option value="twitter">Twitter / X</option>
              <option value="linkedin">LinkedIn</option>
              <option value="facebook">Facebook</option>
              <option value="tiktok">TikTok</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-ink/60 mb-1">Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm"
            >
              <option value="engaging">Engaging</option>
              <option value="funny">Funny</option>
              <option value="professional">Professional</option>
              <option value="minimal">Minimal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-ink/60 mb-1">Variations</label>
            <input
              type="number"
              min={1}
              max={8}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded-sm bg-white text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-clay text-paper px-5 py-2 rounded-sm text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Writing…' : 'Generate captions'}
        </button>
      </form>

      <OutputPanel result={result} loading={loading} error={error} />
    </div>
  )
}
