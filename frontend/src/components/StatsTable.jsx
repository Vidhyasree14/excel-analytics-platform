function fmt(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  return Math.abs(n) >= 1000 ? Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 }) : Math.round(n * 100) / 100
}

const badgeClass = {
  numeric: 'bg-emerald-bg dark:bg-emerald-bg-dark text-emerald',
  categorical: 'bg-amber-bg dark:bg-amber-bg-dark text-amber',
  date: 'bg-sky-100 dark:bg-sky-950 text-sky',
  empty: 'bg-surface-2 dark:bg-surface-2-dark text-muted dark:text-muted-dark',
}

function colLetter(i) {
  let s = ''
  i += 1
  while (i > 0) {
    const rem = (i - 1) % 26
    s = String.fromCharCode(65 + rem) + s
    i = Math.floor((i - 1) / 26)
  }
  return s
}

export default function StatsTable({ stats }) {
  if (!stats?.length) return null

  return (
    <div className="overflow-x-auto card">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[11px] uppercase tracking-wide font-medium text-muted dark:text-muted-dark border-b border-border dark:border-border-dark">
            <th className="text-left px-4 py-3">Column</th>
            <th className="text-right px-3 py-3">Mean</th>
            <th className="text-right px-3 py-3">Median</th>
            <th className="text-right px-3 py-3">Std dev</th>
            <th className="text-right px-3 py-3">Min</th>
            <th className="text-right px-3 py-3">Q1</th>
            <th className="text-right px-3 py-3">Q3</th>
            <th className="text-right px-3 py-3">Max</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((s, i) => (
            <tr key={s.column} className="border-b border-border dark:border-border-dark last:border-0 hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
              <td className="px-4 py-3 font-medium flex items-center gap-2 whitespace-nowrap">
                <span className="chip text-muted dark:text-muted-dark bg-surface-2 dark:bg-surface-2-dark rounded px-1.5 py-0.5">{colLetter(i)}</span>
                {s.column}
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${badgeClass[s.type] || ''}`}>
                  {s.type}
                </span>
              </td>
              {s.type === 'numeric' ? (
                <>
                  <td className="text-right px-3 py-3 font-mono text-xs">{fmt(s.mean)}</td>
                  <td className="text-right px-3 py-3 font-mono text-xs">{fmt(s.median)}</td>
                  <td className="text-right px-3 py-3 font-mono text-xs">{fmt(s.std)}</td>
                  <td className="text-right px-3 py-3 font-mono text-xs">{fmt(s.min)}</td>
                  <td className="text-right px-3 py-3 font-mono text-xs">{fmt(s.q1)}</td>
                  <td className="text-right px-3 py-3 font-mono text-xs">{fmt(s.q3)}</td>
                  <td className="text-right px-3 py-3 font-mono text-xs">{fmt(s.max)}</td>
                </>
              ) : (
                <td colSpan={7} className="px-3 py-3 text-muted dark:text-muted-dark text-xs">
                  {s.type === 'categorical'
                    ? `${s.distinct_values} distinct values · most frequent: ${s.most_frequent}`
                    : s.type === 'date'
                    ? `${s.distinct_values} distinct dates`
                    : 'no data'}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
