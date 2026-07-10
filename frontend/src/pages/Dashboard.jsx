import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import SummaryCards from '../components/SummaryCards.jsx'
import StatsTable from '../components/StatsTable.jsx'
import AIChat from '../components/AIChat.jsx'
import { Histogram, BoxPlot, CategoryBar, CategoryPie, CorrelationHeatmap } from '../components/Charts.jsx'
import { files as filesApi } from '../api'

export default function Dashboard() {
  const { fileId } = useParams()
  const [fileMeta, setFileMeta] = useState(null)
  const [sheet, setSheet] = useState(null)
  const [summary, setSummary] = useState(null)
  const [stats, setStats] = useState(null)
  const [numericCol, setNumericCol] = useState('')
  const [categoricalCol, setCategoricalCol] = useState('')
  const [histogram, setHistogram] = useState(null)
  const [boxplot, setBoxplot] = useState(null)
  const [categoryData, setCategoryData] = useState(null)
  const [correlation, setCorrelation] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    filesApi.detail(fileId).then((f) => {
      setFileMeta(f)
      setSheet(f.sheet_names[0])
    })
  }, [fileId])

  const loadSheetData = useCallback(async () => {
    if (!sheet) return
    try {
      const [s, st] = await Promise.all([filesApi.summary(fileId, sheet), filesApi.stats(fileId, sheet)])
      setSummary(s)
      setStats(st)
      const numeric = st.filter((c) => c.type === 'numeric').map((c) => c.column)
      const categorical = st.filter((c) => c.type === 'categorical').map((c) => c.column)
      setNumericCol(numeric[0] || '')
      setCategoricalCol(categorical[0] || '')
      const corr = await filesApi.chart(fileId, 'correlation', null, sheet)
      setCorrelation(corr)
    } catch (e) {
      setError('Could not analyze this sheet.')
    }
  }, [fileId, sheet])

  useEffect(() => { loadSheetData() }, [loadSheetData])

  useEffect(() => {
    if (!numericCol) return
    filesApi.chart(fileId, 'histogram', numericCol, sheet).then(setHistogram)
    filesApi.chart(fileId, 'box', numericCol, sheet).then(setBoxplot)
  }, [fileId, sheet, numericCol])

  useEffect(() => {
    if (!categoricalCol) return
    filesApi.chart(fileId, 'category', categoricalCol, sheet).then(setCategoryData)
  }, [fileId, sheet, categoricalCol])

  if (!fileMeta) return <div className="min-h-screen"><Navbar /></div>

  const numericColumns = stats?.filter((c) => c.type === 'numeric').map((c) => c.column) || []
  const categoricalColumns = stats?.filter((c) => c.type === 'categorical').map((c) => c.column) || []

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 md:px-10 py-8">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-7">
          <div>
            <Link to="/" className="text-xs font-medium text-muted dark:text-muted-dark hover:text-primary inline-flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6"/></svg>
              All files
            </Link>
            <h2 className="font-display font-extrabold text-2xl mt-1">{fileMeta.original_name}</h2>
          </div>
          {fileMeta.sheet_names.length > 1 && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-muted dark:text-muted-dark">Sheet</label>
              <select
                value={sheet || ''}
                onChange={(e) => setSheet(e.target.value)}
                className="border border-border dark:border-border-dark rounded-lg px-3 py-1.5 text-sm bg-surface dark:bg-surface-dark"
              >
                {fileMeta.sheet_names.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {error && <div className="text-sm bg-rose-bg dark:bg-rose-bg-dark text-rose rounded-lg px-3 py-2 mb-4">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
          <div className="space-y-10">
            <section>
              <SectionHeading title="Summary" />
              <SummaryCards summary={summary} />
            </section>

            <section>
              <SectionHeading title="Column statistics" />
              <StatsTable stats={stats} />
            </section>

            <section>
              <SectionHeading title="Smart visualizations" />
              <div className="flex flex-wrap gap-4 mb-4">
                <ColumnSelect label="Numeric column" value={numericCol} onChange={setNumericCol} options={numericColumns} />
                <ColumnSelect label="Categorical column" value={categoricalCol} onChange={setCategoricalCol} options={categoricalColumns} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ChartCard title="Distribution — histogram"><Histogram data={histogram} /></ChartCard>
                <ChartCard title="Box plot"><BoxPlot data={boxplot} /></ChartCard>
                <ChartCard title="Category breakdown — bar"><CategoryBar data={categoryData} /></ChartCard>
                <ChartCard title="Category share — donut"><CategoryPie data={categoryData} /></ChartCard>
              </div>
            </section>

            <section>
              <SectionHeading title="Correlation" />
              <ChartCard title="Correlation matrix — numeric columns">
                <CorrelationHeatmap data={correlation} />
              </ChartCard>
            </section>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionHeading title="AI insights" />
            <AIChat fileId={fileId} sheet={sheet} />
          </div>
        </div>
      </main>
    </div>
  )
}

function SectionHeading({ title }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
      <h3 className="font-display font-bold text-base">{title}</h3>
    </div>
  )
}

function ChartCard({ title, children }) {
  return (
    <div className="card p-4">
      <div className="text-xs font-medium text-muted dark:text-muted-dark mb-2">{title}</div>
      {children}
    </div>
  )
}

function ColumnSelect({ label, value, onChange, options }) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-medium text-muted dark:text-muted-dark">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border border-border dark:border-border-dark rounded-lg px-3 py-1.5 text-sm bg-surface dark:bg-surface-dark"
      >
        {options.length === 0 ? (
          <option>none available</option>
        ) : (
          options.map((c) => <option key={c} value={c}>{c}</option>)
        )}
      </select>
    </div>
  )
}
