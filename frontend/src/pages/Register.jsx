import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { auth } from '../api'

export default function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await auth.register(username, email, password)
      await auth.login(username, password)
      navigate('/')
    } catch (err) {
      const data = err.response?.data
      setError(data ? Object.values(data).flat().join(' ') : 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="inline-flex w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-2 items-center justify-center mb-3">
            <span className="w-2 h-2 rounded-full bg-white glow-dot" />
          </span>
          <h1 className="font-display font-extrabold text-2xl tracking-tight">Ledger</h1>
          <p className="text-xs text-muted dark:text-muted-dark mt-1">Excel &amp; CSV analytics, powered by AI</p>
        </div>
        <form onSubmit={handleSubmit} className="card shadow-soft p-7 space-y-4">
          <h2 className="font-display font-bold text-lg mb-1">Create an account</h2>
          {error && (
            <div className="text-sm bg-rose-bg dark:bg-rose-bg-dark text-rose rounded-lg px-3 py-2">{error}</div>
          )}
          <div>
            <label className="text-xs font-medium text-muted dark:text-muted-dark block mb-1.5">Username</label>
            <input
              className="w-full border border-border dark:border-border-dark rounded-lg px-3 py-2.5 text-sm bg-surface-2 dark:bg-surface-2-dark focus:bg-white dark:focus:bg-surface-dark transition-colors"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted dark:text-muted-dark block mb-1.5">Email</label>
            <input
              type="email"
              className="w-full border border-border dark:border-border-dark rounded-lg px-3 py-2.5 text-sm bg-surface-2 dark:bg-surface-2-dark focus:bg-white dark:focus:bg-surface-dark transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted dark:text-muted-dark block mb-1.5">Password</label>
            <input
              type="password"
              minLength={6}
              className="w-full border border-border dark:border-border-dark rounded-lg px-3 py-2.5 text-sm bg-surface-2 dark:bg-surface-2-dark focus:bg-white dark:focus:bg-surface-dark transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            disabled={loading}
            className="btn-primary w-full font-semibold text-sm rounded-lg py-2.5"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
          <p className="text-xs text-muted dark:text-muted-dark text-center pt-1">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-medium">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
