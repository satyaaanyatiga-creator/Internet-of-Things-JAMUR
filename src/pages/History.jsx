import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Droplets, Thermometer, Cpu, Wifi,
  AlertTriangle, Settings, PlayCircle,
  Info, History as HistoryIcon, Trash2, RefreshCw, Database
} from 'lucide-react'
import SensorChart from '../components/SensorChart.jsx'
import { useDashboardStore } from '../store/useDashboardStore.js'
import {
  formatTimestamp, formatTemp, formatHumidity,
  toChartData, TIME_RANGES, filterHistory
} from '../utils/formatData.js'
import { fetchSensorHistory, fetchActivityLog } from '../lib/dbService.js'

const CHART_TABS = [
  { key: 'REALTIME', label: 'Live',   ms: TIME_RANGES.REALTIME.ms },
  { key: 'HOUR_1',   label: '1 Jam',  ms: TIME_RANGES.HOUR_1.ms  },
  { key: 'HOUR_6',   label: '6 Jam',  ms: TIME_RANGES.HOUR_6.ms  },
  { key: 'HOUR_24',  label: '24 Jam', ms: TIME_RANGES.HOUR_24.ms },
]

const ACTIVITY_META = {
  pump:        { icon: Droplets,     color: '#4cc7f4',  bg: 'rgba(76,199,244,0.12)'  },
  mode:        { icon: Settings,     color: '#a78bfa',  bg: 'rgba(167,139,250,0.12)' },
  device:      { icon: Cpu,          color: '#1fb65f',  bg: 'rgba(31,182,95,0.12)'   },
  mqtt:        { icon: Wifi,         color: '#2dd4bf',  bg: 'rgba(45,212,191,0.12)'  },
  'mqtt-error':{ icon: AlertTriangle,color: '#f87171',  bg: 'rgba(248,113,113,0.12)' },
  warning:     { icon: AlertTriangle,color: '#fb923c',  bg: 'rgba(251,146,60,0.12)'  },
  demo:        { icon: PlayCircle,   color: '#fbbf24',  bg: 'rgba(251,191,36,0.12)'  },
  default:     { icon: Info,         color: '#64748b',  bg: 'rgba(255,255,255,0.05)' },
}

// Merge local (browser) + Supabase rows, deduplicate by timestamp proximity
function mergeHistories(local, remote) {
  if (!remote.length) return local
  // Konversi baris Supabase ke format store
  const remapped = remote.map(r => ({
    ts:          new Date(r.created_at).getTime(),
    suhu:        r.suhu,
    kelembapan:  r.kelembapan,
    suhu1:       r.suhu1,
    suhu2:       r.suhu2,
    suhu3:       r.suhu3,
    kelembapan1: r.kelembapan1,
    kelembapan2: r.kelembapan2,
    kelembapan3: r.kelembapan3,
  }))
  // Gabungkan dan sort, buang duplikat yang berdekatan (<30 detik)
  const combined = [...remapped, ...local].sort((a, b) => a.ts - b.ts)
  const deduped = []
  for (const entry of combined) {
    const last = deduped[deduped.length - 1]
    if (!last || entry.ts - last.ts >= 30_000) deduped.push(entry)
  }
  return deduped
}

// Merge activity logs, deduplicate by message+time
function mergeActivities(local, remote) {
  if (!remote.length) return local
  const remapped = remote.map(r => ({
    id:      r.id,
    ts:      new Date(r.created_at).getTime(),
    type:    r.type,
    message: r.message,
    icon:    r.icon ?? 'info',
  }))
  const existing = new Set(local.map(l => l.message + '|' + Math.floor(l.ts / 60_000)))
  const newOnes = remapped.filter(r => !existing.has(r.message + '|' + Math.floor(r.ts / 60_000)))
  return [...local, ...newOnes].sort((a, b) => b.ts - a.ts).slice(0, 500)
}

function ActivityItem({ entry, index }) {
  const meta = ACTIVITY_META[entry.type] ?? ACTIVITY_META.default
  const Icon = meta.icon
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.015, 0.2) }}
      className="flex items-start gap-3 py-3"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
    >
      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: meta.bg }}>
        <Icon size={14} style={{ color: meta.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-200 leading-snug">{entry.message}</p>
        <p className="text-xs text-slate-600 mt-0.5">{formatTimestamp(entry.ts)}</p>
      </div>
    </motion.div>
  )
}

export default function History() {
  const [chartTab, setChartTab] = useState('HOUR_1')
  const [loading, setLoading] = useState(false)
  const [dbHistory, setDbHistory]       = useState([])
  const [dbActivities, setDbActivities] = useState([])
  const [dataSource, setDataSource]     = useState('local') // 'local' | 'db'

  const sensorHistory = useDashboardStore(s => s.sensorHistory)
  const activityLog   = useDashboardStore(s => s.activityLog)
  const clearHistory  = useDashboardStore(s => s.clearHistory)

  // Muat data dari Supabase saat halaman dibuka
  useEffect(() => {
    loadFromSupabase()
  }, [])

  async function loadFromSupabase() {
    setLoading(true)
    try {
      const [dbRows, dbLogs] = await Promise.all([
        fetchSensorHistory(24, 1000),
        fetchActivityLog(200),
      ])
      setDbHistory(dbRows)
      setDbActivities(dbLogs)
      if (dbRows.length > 0 || dbLogs.length > 0) {
        setDataSource('db')
      }
    } catch (err) {
      console.error('[History] gagal muat dari Supabase:', err)
    } finally {
      setLoading(false)
    }
  }

  // Gabungkan data lokal + Supabase
  const mergedHistory    = useMemo(() => mergeHistories(sensorHistory, dbHistory),    [sensorHistory, dbHistory])
  const mergedActivities = useMemo(() => mergeActivities(activityLog, dbActivities),  [activityLog, dbActivities])

  const selectedMs = CHART_TABS.find(t => t.key === chartTab)?.ms ?? TIME_RANGES.HOUR_1.ms

  const filtered   = filterHistory(mergedHistory, selectedMs)
  const tempData   = toChartData(filtered, ['suhu', 'suhu1', 'suhu2', 'suhu3'])
  const humData    = toChartData(filtered, ['kelembapan', 'kelembapan1', 'kelembapan2', 'kelembapan3'])

  // Stats
  const pumpOnCount  = useMemo(() =>
    mergedActivities.filter(a => a.type === 'pump' && /on|nyala|aktif|mulai/i.test(a.message)).length,
    [mergedActivities])
  const pumpOffCount = useMemo(() =>
    mergedActivities.filter(a => a.type === 'pump' && /off|mati|berhenti|idle/i.test(a.message)).length,
    [mergedActivities])
  const warnCount    = useMemo(() =>
    mergedActivities.filter(a => a.type === 'warning').length,
    [mergedActivities])

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-poppins text-white">History & Analytics</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-slate-500 font-medium">
              Riwayat aktivitas & grafik sensor
            </p>
            {dataSource === 'db' && (
              <span className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(31,182,95,0.15)', color: '#1fb65f' }}>
                <Database size={10} /> Supabase
              </span>
            )}
            {dataSource === 'local' && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(100,116,139,0.15)', color: '#64748b' }}>
                Lokal
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 self-start">
          <button
            onClick={loadFromSupabase}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all active:scale-95"
            style={{ background: 'rgba(76,199,244,0.1)', color: '#4cc7f4', border: '1px solid rgba(76,199,244,0.2)' }}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Memuat...' : 'Refresh DB'}
          </button>
          <button
            onClick={() => { if (confirm('Hapus semua history lokal?')) clearHistory() }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all active:scale-95"
            style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <Trash2 size={13} /> Clear Lokal
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Data Sensor',  value: mergedHistory.length,    color: '#4cc7f4', icon: Thermometer },
          { label: 'Pompa ON',     value: pumpOnCount,             color: '#1fb65f', icon: Droplets    },
          { label: 'Pompa OFF',    value: pumpOffCount,            color: '#fb923c', icon: Droplets    },
          { label: 'Peringatan',   value: warnCount,               color: '#f87171', icon: AlertTriangle},
        ].map(item => {
          const Icon = item.icon
          return (
            <div key={item.label} className="card flex items-center gap-3 py-3 px-4">
              <Icon size={20} style={{ color: item.color }} />
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">{item.label}</p>
                <p className="text-2xl font-bold font-poppins text-white">{item.value}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Chart */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h2 className="section-title">Grafik Sensor</h2>
          <div className="flex gap-1 p-1 rounded-2xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
            {CHART_TABS.map(t => (
              <button key={t.key} onClick={() => setChartTab(t.key)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                style={chartTab === t.key ? {
                  background: 'rgba(76,199,244,0.2)', color: '#4cc7f4',
                  border: '1px solid rgba(76,199,244,0.3)'
                } : { color: '#475569' }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-slate-500 gap-2">
            <RefreshCw size={18} className="animate-spin" />
            <span className="text-sm font-medium">Memuat data dari Supabase...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-slate-600 gap-2">
            <Thermometer size={28} />
            <p className="text-sm font-medium">Tidak ada data dalam rentang ini</p>
            <p className="text-xs text-center">Coba rentang waktu yang lebih panjang atau tunggu data masuk</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Thermometer size={14} style={{ color: '#4cc7f4' }} />
                <span className="text-sm font-bold text-white">Suhu (°C)</span>
                <span className="text-xs text-slate-600">— {filtered.length} titik</span>
              </div>
              <SensorChart data={tempData} lines={['suhu','suhu1','suhu2','suhu3']}
                height={180} unit="°C" yDomain={[15,40]} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Droplets size={14} style={{ color: '#1fb65f' }} />
                <span className="text-sm font-bold text-white">Kelembapan (%)</span>
              </div>
              <SensorChart data={humData} lines={['kelembapan','kelembapan1','kelembapan2','kelembapan3']}
                height={180} unit="%" yDomain={[50,100]} />
            </div>
          </div>
        )}
      </motion.div>

      {/* Activity Log */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.05 }} className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="section-title">Log Aktivitas</h2>
            <p className="text-xs text-slate-600 mt-0.5">{mergedActivities.length} entri</p>
          </div>
        </div>

        {mergedActivities.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-slate-600 gap-2">
            <HistoryIcon size={28} />
            <p className="text-sm font-medium">Belum ada aktivitas</p>
            <p className="text-xs text-center">Log akan muncul saat ESP32 mengirim data<br/>atau saat pompa dinyalakan/dimatikan</p>
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            {mergedActivities.map((entry, i) => (
              <ActivityItem key={entry.id ?? i} entry={entry} index={i} />
            ))}
          </div>
        )}
      </motion.div>

      {/* Sensor data table */}
      {mergedHistory.length > 0 && (
        <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.1 }} className="card overflow-x-auto">
          <h2 className="section-title mb-4">Data Sensor Terbaru</h2>
          <table className="w-full text-xs min-w-[600px]">
            <thead>
              <tr>
                {['Waktu','Suhu','RH','S1 °C','S2 °C','S3 °C','S1 %','S2 %','S3 %'].map(h => (
                  <th key={h} className="pb-2 text-left text-slate-500 font-bold uppercase tracking-wide pr-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[...mergedHistory].reverse().slice(0, 20).map((row, i) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">{formatTimestamp(row.ts)}</td>
                  <td className="py-2 pr-3 font-bold text-white">{formatTemp(row.suhu)}</td>
                  <td className="py-2 pr-3 font-bold text-white">{formatHumidity(row.kelembapan)}</td>
                  <td className="py-2 pr-3 text-slate-400">{formatTemp(row.suhu1)}</td>
                  <td className="py-2 pr-3 text-slate-400">{formatTemp(row.suhu2)}</td>
                  <td className="py-2 pr-3 text-slate-400">{formatTemp(row.suhu3)}</td>
                  <td className="py-2 pr-3 text-slate-400">{formatHumidity(row.kelembapan1)}</td>
                  <td className="py-2 pr-3 text-slate-400">{formatHumidity(row.kelembapan2)}</td>
                  <td className="py-2 pr-3 text-slate-400">{formatHumidity(row.kelembapan3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  )
}
