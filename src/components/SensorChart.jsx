import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { formatChartTime } from '../utils/formatData.js'

// Kelembapan → #1fb65f family | Suhu → #4cc7f4 family
const COLORS = {
  suhu:        '#4cc7f4',
  suhu1:       '#93e0ff',
  suhu2:       '#38bdf8',
  suhu3:       '#0ea5e9',
  kelembapan:  '#1fb65f',
  kelembapan1: '#56e89a',
  kelembapan2: '#10b981',
  kelembapan3: '#059669',
}

const LABELS = {
  suhu:        'Suhu Rata-rata',
  kelembapan:  'Kelembapan Rata-rata',
  suhu1:       'Suhu S1', suhu2: 'Suhu S2', suhu3: 'Suhu S3',
  kelembapan1: 'RH S1',   kelembapan2: 'RH S2', kelembapan3: 'RH S3',
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-2xl p-3 text-xs"
      style={{ background: '#0d1526', border: '1px solid rgba(76,199,244,0.2)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
      <p className="font-bold text-white mb-1.5">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 mb-0.5">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color, boxShadow: `0 0 4px ${p.color}` }} />
          <span className="text-slate-400">{LABELS[p.dataKey] ?? p.dataKey}:</span>
          <span className="font-bold text-white">
            {p.value != null ? parseFloat(p.value).toFixed(1) : '—'}
            {p.dataKey.startsWith('suhu') ? '°C' : p.dataKey.startsWith('kelembapan') ? '%' : ''}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function SensorChart({
  data = [], lines = ['suhu', 'kelembapan'],
  height = 240, unit = '', yDomain = 'auto',
  emptyMessage = 'Belum ada data — tunggu data masuk…',
}) {
  const chartData = data.map(d => ({ ...d, time: formatChartTime(d.ts) }))

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-28 text-slate-600 text-sm font-medium">
        {emptyMessage}
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="time"
          tick={{ fontSize: 10, fill: '#475569', fontFamily: 'Nunito' }}
          tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis domain={yDomain}
          tick={{ fontSize: 10, fill: '#475569', fontFamily: 'Nunito' }}
          tickLine={false} axisLine={false}
          tickFormatter={v => `${v}${unit}`} width={42} />
        <Tooltip content={<CustomTooltip />} />
        <Legend formatter={value => (
          <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'Nunito', fontWeight: 600 }}>
            {LABELS[value] ?? value}
          </span>
        )} />
        {lines.map(key => (
          <Line key={key} type="monotone" dataKey={key}
            stroke={COLORS[key] ?? '#4cc7f4'} strokeWidth={2}
            dot={false} activeDot={{ r: 4, strokeWidth: 0 }}
            connectNulls
            style={{ filter: `drop-shadow(0 0 3px ${COLORS[key] ?? '#4cc7f4'})` }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
