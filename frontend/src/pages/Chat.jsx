import { useState, useRef, useEffect } from 'react'
import { api } from '../api.js'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(e) {
    e.preventDefault()
    if (!input.trim()) return
    setError('')
    const next = [...messages, { role: 'user', content: input }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const data = await api.chat(next)
      setMessages([...next, { role: 'assistant', content: data.result }])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)]">
      <h1 className="font-display text-2xl font-semibold mb-1">Chat Assistant</h1>
      <p className="text-ink/60 text-sm mb-6">Ask anything — freeform conversation.</p>

      <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
        {messages.length === 0 && (
          <p className="text-sm text-ink/40">Start typing below to begin the conversation.</p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] px-4 py-2 rounded-md text-sm whitespace-pre-wrap ${
              m.role === 'user'
                ? 'bg-clay text-paper ml-auto'
                : 'bg-white/60 border border-line'
            }`}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="max-w-[85%] px-4 py-2 rounded-md text-sm bg-white/60 border border-line animate-pulse">
            Thinking…
          </div>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 px-3 py-2 border border-line rounded-sm bg-white text-sm focus:outline-none focus:ring-2 focus:ring-clay/40"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-clay text-paper px-5 py-2 rounded-sm text-sm font-medium disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  )
}
