import { useEffect, useRef, useState } from 'react'
import { files as filesApi } from '../api'

const SUGGESTIONS = [
  'Explain this dataset in plain terms',
  'Which column has the most impact on the outcome?',
  'Are there any hidden patterns or anomalies?',
  'Summarize the key business insights',
]

export default function AIChat({ fileId, sheet }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    filesApi.chatHistory(fileId).then(setMessages).catch(() => {})
  }, [fileId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function send(question) {
    const q = (question ?? input).trim()
    if (!q || loading) return
    setError('')
    setInput('')
    setMessages((m) => [...m, { role: 'user', content: q, created_at: new Date().toISOString() }])
    setLoading(true)
    try {
      const { answer } = await filesApi.askAI(fileId, q, sheet)
      setMessages((m) => [...m, { role: 'assistant', content: answer, created_at: new Date().toISOString() }])
    } catch (err) {
      setError(err.response?.data?.detail || 'The AI request failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card flex flex-col h-[560px] overflow-hidden">
      <div className="border-b border-border dark:border-border-dark px-4 py-3.5 flex items-center gap-2 bg-gradient-to-r from-primary/5 to-transparent">
        <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary to-primary-2 flex items-center justify-center">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>
        </span>
        <h3 className="font-display font-bold text-sm">Ask the data</h3>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && !loading && (
          <div className="space-y-2">
            <p className="text-xs text-muted dark:text-muted-dark font-medium">Try asking:</p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="block w-full text-left text-sm border border-border dark:border-border-dark rounded-lg px-3 py-2.5 hover:border-primary hover:bg-primary/5 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] text-sm rounded-2xl px-3.5 py-2.5 whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-primary to-primary-2 text-white'
                  : 'bg-surface-2 dark:bg-surface-2-dark text-ink dark:text-ink-dark'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-surface-2 dark:bg-surface-2-dark text-muted dark:text-muted-dark text-sm rounded-2xl px-3.5 py-2.5 font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary glow-dot" />
              thinking…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <div className="text-xs text-rose px-4 pb-1">{error}</div>}

      <form
        onSubmit={(e) => { e.preventDefault(); send() }}
        className="border-t border-border dark:border-border-dark p-3 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this dataset…"
          className="flex-1 border border-border dark:border-border-dark rounded-full px-4 py-2.5 text-sm bg-surface-2 dark:bg-surface-2-dark focus:bg-white dark:focus:bg-surface-dark transition-colors"
        />
        <button
          disabled={loading}
          className="btn-primary text-sm font-semibold rounded-full px-5 py-2.5"
        >
          Ask
        </button>
      </form>
    </div>
  )
}
