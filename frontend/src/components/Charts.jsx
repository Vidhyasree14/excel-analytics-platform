import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const PIE_COLORS = ['#6D5EF9', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9', '#8B7CFF', '#34D399', '#FBBF24']

const tooltipStyle = {
  fontSize: 12,
  fontFamily: 'IBM Plex Mono, monospace',
  borderRadius: 10,
  border: '1px solid #E7E7EC',
  boxShadow: '0 8px 24px -12px rgba(18,18,24,0.2)',
}

export function Histogram({ data }) {
  if (!data?.bins?.length) return <Empty label="no numeric data" />
  const chartData = data.counts.map((count, i) => ({
    range: `${round(data.bins[i])}–${round(data.bins[i + 1])}`,
    count,
  }))
  return (
    <ResponsiveContainer width="100%" height={230}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 8 }}>
        <CartesianGrid stroke="currentColor" className="text-border dark:text-border-dark" vertical={false} />
        <XAxis dataKey="range" tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} interval={Math.ceil(chartData.length / 8)} />
        <YAxis tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="count" fill="#6D5EF9" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function BoxPlot({ data }) {
  if (!data || data.min === undefined) return <Empty label="no numeric data" />
  const { min, q1, median, q3, max, whisker_low, whisker_high } = data
  const range = max - min || 1
  const pct = (v) => ((v - min) / range) * 100

  return (
    <div className="px-4 py-10">
      <div className="relative h-10">
        <div
          className="absolute top-1/2 h-px bg-border dark:bg-border-dark"
          style={{ left: `${pct(whisker_low)}%`, width: `${pct(whisker_high) - pct(whisker_low)}%` }}
        />
        <div className="absolute top-1/2 w-px h-4 bg-muted dark:bg-muted-dark -translate-y-1/2" style={{ left: `${pct(whisker_low)}%` }} />
        <div className="absolute top-1/2 w-px h-4 bg-muted dark:bg-muted-dark -translate-y-1/2" style={{ left: `${pct(whisker_high)}%` }} />
        <div
          className="absolute top-1/2 h-7 bg-primary/15 border-2 border-primary rounded-md -translate-y-1/2"
          style={{ left: `${pct(q1)}%`, width: `${pct(q3) - pct(q1)}%` }}
        />
        <div className="absolute top-1/2 w-0.5 h-7 bg-primary -translate-y-1/2" style={{ left: `${pct(median)}%` }} />
      </div>
      <div className="flex justify-between text-[11px] font-mono text-muted dark:text-muted-dark mt-2">
        <span>min {round(min)}</span>
        <span>q1 {round(q1)}</span>
        <span>median {round(median)}</span>
        <span>q3 {round(q3)}</span>
        <span>max {round(max)}</span>
      </div>
    </div>
  )
}

export function CategoryBar({ data }) {
  if (!data?.labels?.length) return <Empty label="no categorical data" />
  const chartData = data.labels.map((label, i) => ({ label, value: data.values[i] }))
  const height = Math.max(180, chartData.length * 34)
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
        <CartesianGrid stroke="currentColor" className="text-border dark:text-border-dark" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
        <YAxis dataKey="label" type="category" width={110} tick={{ fontSize: 11 }} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="value" fill="#6D5EF9" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function CategoryPie({ data }) {
  if (!data?.labels?.length) return <Empty label="no categorical data" />
  const chartData = data.labels.map((label, i) => ({ name: label, value: data.values[i] }))
  const total = chartData.reduce((s, d) => s + d.value, 0)
  return (
    <div>
      <ResponsiveContainer width="100%" height={210}>
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 justify-center mt-1 text-[11px] font-mono text-muted dark:text-muted-dark">
        {chartData.map((d, i) => (
          <span key={d.name} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
            {d.name} {Math.round((d.value / total) * 100)}%
          </span>
        ))}
      </div>
    </div>
  )
}

export function CorrelationHeatmap({ data }) {
  if (!data?.columns?.length || data.columns.length < 2) {
    return <Empty label="need at least two numeric columns" />
  }
  const { columns, matrix } = data
  const colorFor = (v) => {
    if (v >= 0) return `rgba(109, 94, 249, ${Math.abs(v) * 0.85})`
    return `rgba(244, 63, 94, ${Math.abs(v) * 0.85})`
  }
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-[11px] font-mono">
        <thead>
          <tr>
            <th></th>
            {columns.map((c) => (
              <th key={c} className="px-2 py-1 text-muted dark:text-muted-dark font-medium whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={columns[i]}>
              <td className="px-2 py-1 text-muted dark:text-muted-dark font-medium whitespace-nowrap">{columns[i]}</td>
              {row.map((v, j) => (
                <td key={j} className="w-14 h-9 text-center rounded" style={{ background: colorFor(v) }}>
                  <span style={{ color: Math.abs(v) > 0.55 ? '#fff' : 'inherit' }}>{v.toFixed(2)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Empty({ label }) {
  return <p className="text-xs font-mono text-muted dark:text-muted-dark py-8 text-center">{label}</p>
}

function round(n) {
  return Math.round(n * 100) / 100
}
