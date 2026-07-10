import { useNavigate, Link } from 'react-router-dom'
import { auth } from '../api'
import { useTheme } from '../useTheme'

export default function Navbar() {
  const navigate = useNavigate()
  const { isDark, toggle } = useTheme()

  function handleLogout() {
    auth.logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 backdrop-blur-md bg-canvas/80 dark:bg-canvas-dark/80 border-b border-border dark:border-border-dark px-6 md:px-10 py-4 flex items-center justify-between gap-3">
      <Link to="/" className="flex items-center gap-2.5">
        <span className="relative w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-primary-2 flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-white glow-dot" />
        </span>
        <span className="font-display font-extrabold text-lg tracking-tight">Ledger</span>
        <span className="hidden sm:inline text-[11px] chip text-muted dark:text-muted-dark bg-surface-2 dark:bg-surface-2-dark rounded-full px-2 py-0.5 ml-1">
          AI analytics
        </span>
      </Link>

      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          aria-label="Toggle dark mode"
          className="w-9 h-9 rounded-full flex items-center justify-center border border-border dark:border-border-dark hover:border-primary transition-colors"
        >
          {isDark ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></svg>
          )}
        </button>
        <span className="hidden sm:inline text-xs chip text-muted dark:text-muted-dark bg-surface-2 dark:bg-surface-2-dark rounded-full px-3 py-1.5">
          {auth.username()}
        </span>
        <button
          onClick={handleLogout}
          className="text-xs font-medium border border-border dark:border-border-dark rounded-full px-3.5 py-1.5 text-muted dark:text-muted-dark hover:text-ink dark:hover:text-ink-dark hover:border-ink dark:hover:border-ink-dark transition-colors"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}
