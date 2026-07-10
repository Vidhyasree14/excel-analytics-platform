export default function SummaryCards({ summary }) {
  if (!summary) return null

  const cards = [
    { label: 'Total rows', value: summary.rows.toLocaleString(), icon: 'rows' },
    { label: 'Total columns', value: summary.columns, icon: 'cols' },
    {
      label: 'Missing values',
      value: summary.missing_values.toLocaleString(),
      tone: summary.missing_values > 0 ? 'amber' : 'emerald',
    },
    {
      label: 'Duplicate rows',
      value: summary.duplicate_rows.toLocaleString(),
      tone: summary.duplicate_rows > 0 ? 'rose' : 'emerald',
    },
    { label: 'Numeric columns', value: summary.numeric_columns },
    { label: 'Categorical columns', value: summary.categorical_columns },
    { label: 'Date columns', value: summary.date_columns },
    { label: 'File size', value: `${summary.file_size_kb} kb` },
  ]

  const toneClass = {
    amber: 'text-amber',
    rose: 'text-rose',
    emerald: 'text-emerald',
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div key={c.label} className="card px-4 py-4">
          <div className="text-[11px] font-medium text-muted dark:text-muted-dark">{c.label}</div>
          <div className={`font-display font-extrabold text-2xl mt-1 ${toneClass[c.tone] || ''}`}>{c.value}</div>
        </div>
      ))}
    </div>
  )
}
