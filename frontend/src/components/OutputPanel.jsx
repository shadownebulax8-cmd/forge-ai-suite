import { useState } from 'react'

export default function OutputPanel({ result, loading, error }) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (loading) {
    return (
      <div className="border border-line rounded-md p-5 text-sm text-ink/50 animate-pulse">
        Generating…
      </div>
    )
  }

  if (error) {
    return (
      <div className="border border-red-200 bg-red-50 rounded-md p-5 text-sm text-red-700">
        {error}
      </div>
    )
  }

  if (!result) return null

  return (
    <div className="border border-line rounded-md p-5 bg-white/40 relative">
      <button
        onClick={copy}
        className="absolute top-3 right-3 text-xs px-2 py-1 border border-line rounded-sm text-ink/60 hover:border-clay hover:text-clay"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="whitespace-pre-wrap text-sm font-body leading-relaxed pr-16">{result}</pre>
    </div>
  )
}
