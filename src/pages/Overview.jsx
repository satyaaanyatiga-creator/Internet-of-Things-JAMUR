import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Thermometer, Droplets, Cpu, Wifi, WifiOff,
  Activity, AlertTriangle, CheckCircle, Zap, Eye, X
} from 'lucide-react'
import MushroomAnimation from '../components/MushroomAnimation.jsx'
import TemperatureCard from '../components/TemperatureCard.jsx'
import HumidityCard from '../components/HumidityCard.jsx'
import SensorChart from '../components/SensorChart.jsx'
import { useSensorData } from '../hooks/useSensorData.js'
import { useDashboardStore } from '../store/useDashboardStore.js'
import { formatTemp, formatHumidity, formatTimeAgo, filterHistory, toChartData, TIME_RANGES } from '../utils/formatData.js'
import { getMqttStatusMeta } from '../utils/sensorStatus.js'

// ── Alert detail modal ────────────────────────────────────────────────────────
function AlertModal({ alerts, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="card w-full max-w-sm"
        style={{ border: '1px solid rgba(239,68,68,0.3)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(239,68,68,0.15)' }}>
              <AlertTriangle size={16} className="text-red-400" />
            </div>
            <h3 className="font-bold font-poppins text-white">Detail Peringatan</h3>
          </div>
          <button onClick={onClose}
            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-200 transition-colors"
            style={{ background: 'rgba(255,255,255,0.05)' }}>
            <X size={15} />
          </button>
        </div>

        {/* Alert list */}
        <div className="space-y-2">
          {alerts.length === 0 ? (
            <div className="flex items-center gap-3 py-4 justify-center">
              <CheckCircle size={20} className="text-humid" />
              <span className="text-sm font-semibold text-humid">Semua kondisi normal</span>
            </div>
          ) : (
            alerts.map((a, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 rounded-2xl px-4 py-3"
                style={{
                  background: a.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(251,146,60,0.1)',
                  border: `1px solid ${a.type === 'error' ? 'rgba(239,68,68,0.25)' : 'rgba(251,146,60,0.25)'}`,
                }}
              >
                <AlertTriangle size={14}
                  className={a.type === 'error' ? 'text-red-400' : 'text-orange-400'}
                  style={{ marginTop: 2, flexShrink: 0 }} />
                <p className={`text-sm font-semibold ${a.type === 'error' ? 'text-red-300' : 'text-orange-300'}`}>
                  {a.msg}
                </p>
              </motion.div>
            ))
          )}
        </div>

        <button onClick={onClose}
          className="w-full mt-4 py-2.5 rounded-2xl text-sm font-bold transition-all active:scale-95"
          style={{ background: 'rgba(255,255,255,0.06)', color: '#94a3b8' }}>
          Tutup
        </button>
      </motion.div>
    </motion.div>
  )
}

// ── Stat chip ─────────────────────────────────────────────────────────────────
function StatChip({ icon: Icon, label, value, color = 'text-slate-200', onClick, clickable }) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 transition-all ${clickable ? 'cursor-pointer hover:scale-[1.02] active:scale-95' : ''}`}
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      onClick={onClick}
    >
      <Icon size={16} className={color} />
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide leading-none">{label}</p>
        <p className={`text-sm font-bold ${color} leading-tight mt-0.5 truncate`}>{value}</p>
      </div>
      {clickable && <span className="text-[10px] text-slate-600 font-medium shrink-0">tap →</span>}
    </div>
  )
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
})

export default function Overview() {
  const [showAlertModal, setShowAlertModal] = useState(false)

  const {
    suhu, kelembapan, sensorAktif,
    modeStatus, status, pumpState, esp32State,
    tempCondition, humidCondition,
    mushroomMood, alerts, isDemo, mqttStatus,
    sensorHistory, lastUpdated,
  } = useSensorData()

  const startDemo = useDashboardStore(s => s.startDemo)
  const stopDemo  = useDashboardStore(s => s.stopDemo)
  const mqttMeta  = getMqttStatusMeta(mqttStatus)

  const recentData = toChartData(
    filterHistory(sensorHistory, TIME_RANGES.REALTIME.ms),
    ['suhu', 'kelembapan']
  )

  const isConnected = mqttStatus === 'connected'

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Demo banner */}
      <AnimatePresence>
        {isDemo && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="demo-banner rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Eye size={15} className="text-yellow-600 shrink-0" />
              <span className="font-bold text-yellow-700 text-xs sm:text-sm truncate">
                DEMO MODE — Data simulasi aktif
              </span>
            </div>
            <button onClick={stopDemo} className="text-xs font-bold text-yellow-700 underline shrink-0">
              Stop
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Welcome hero */}
      <motion.div {...fadeUp(0)} className="card overflow-hidden relative"
        style={{
          background: 'linear-gradient(135deg, #080d1a 0%, #0d1a2e 50%, #071a0d 100%)',
          border: '1px solid rgba(76,199,244,0.15)',
        }}
      >
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="flex-1 z-10 text-center sm:text-left">
            <p className="text-slate-400 text-xs font-semibold mb-1">👋 Selamat datang di</p>
            <h1 className="text-2xl sm:text-3xl font-bold font-poppins leading-tight text-gradient-hero">
              Smart Mushroom Garden
            </h1>
            <p className="text-xs font-medium mt-0.5" style={{ color: '#4cc7f4' }}>Kawe 04</p>
            <p className="text-slate-400 mt-2 text-xs sm:text-sm leading-relaxed max-w-md">
              Dashboard monitoring dan kontrol otomatis sistem penyiraman jamur tiram berbasis IoT.
            </p>

            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
              <div className="rounded-2xl px-3 py-2" style={{ background: 'rgba(76,199,244,0.1)', border: '1px solid rgba(76,199,244,0.15)' }}>
                <p className="text-[10px] text-slate-400 font-medium">Suhu</p>
                <p className="text-base font-bold text-white">{formatTemp(suhu)}</p>
              </div>
              <div className="rounded-2xl px-3 py-2" style={{ background: 'rgba(31,182,95,0.1)', border: '1px solid rgba(31,182,95,0.15)' }}>
                <p className="text-[10px] text-slate-400 font-medium">Kelembapan</p>
                <p className="text-base font-bold text-white">{formatHumidity(kelembapan)}</p>
              </div>
              <div className="rounded-2xl px-3 py-2" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <p className="text-[10px] text-slate-400 font-medium">Mode</p>
                <p className="text-base font-bold text-white">{modeStatus ?? '—'}</p>
              </div>
            </div>

            {!isConnected && !isDemo && (
              <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-3 items-center">
                <span className="text-xs text-slate-500">Belum terhubung ke ESP32.</span>
                <button onClick={startDemo}
                  className="font-bold text-xs px-3 py-2 rounded-xl active:scale-95 transition-all"
                  style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }}>
                  🎮 Demo Mode
                </button>
              </div>
            )}
          </div>

          <div className="shrink-0 flex items-center justify-center">
            <MushroomAnimation mood={mushroomMood} size={90} showLabel={false} />
          </div>
        </div>
        <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -right-6 -bottom-10 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />
      </motion.div>

      {/* 4 main cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <motion.div {...fadeUp(0.05)} className="flex">
          <TemperatureCard value={suhu} condition={tempCondition} label="Suhu Rata-rata" className="flex-1" />
        </motion.div>
        <motion.div {...fadeUp(0.1)} className="flex">
          <HumidityCard value={kelembapan} condition={humidCondition} label="Kelembapan Rata-rata" className="flex-1" />
        </motion.div>

        {/* Pump card */}
        <motion.div {...fadeUp(0.15)} className="flex">
          <div className="card card-hover flex flex-col justify-between flex-1" style={{ minHeight: 180 }}>
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{ background: pumpState === 'on' ? 'rgba(31,182,95,0.2)' : 'rgba(255,255,255,0.05)' }}>
                <Droplets size={22} style={{ color: pumpState === 'on' ? '#1fb65f' : '#475569' }} />
              </div>
              <span className={`badge ${pumpState === 'on' ? 'badge-green' : 'badge-gray'}`}>
                {pumpState === 'on' ? 'Aktif' : 'Idle'}
              </span>
            </div>
            <div>
              <p className="label-text">Status Pompa</p>
              <motion.p key={pumpState} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-2xl font-bold font-poppins mt-1 text-white">
                {pumpState === 'on' ? 'ON' : pumpState === 'off' ? 'OFF' : '—'}
              </motion.p>
              <p className="text-xs text-slate-500 mt-1">{status ?? 'Menunggu data…'}</p>
            </div>
            {pumpState === 'on' && (
              <div className="flex gap-1">
                {[0,1,2,3].map(i => (
                  <motion.div key={i} className="w-1 h-6 rounded-full" style={{ background: '#1fb65f' }}
                    animate={{ scaleY: [0.4,1,0.4] }}
                    transition={{ duration: 0.8, delay: i*0.15, repeat: Infinity }}
                  />
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* ESP32 card */}
        <motion.div {...fadeUp(0.2)} className="flex">
          <div className="card card-hover flex flex-col justify-between flex-1" style={{ minHeight: 180 }}>
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{ background: esp32State === 'online' ? 'rgba(31,182,95,0.15)' : 'rgba(255,255,255,0.05)' }}>
                <Cpu size={22} style={{ color: esp32State === 'online' ? '#1fb65f' : '#475569' }} />
              </div>
              <span className={`badge ${esp32State === 'online' ? 'badge-green' : 'badge-gray'}`}>
                {esp32State === 'online' ? 'Online' : 'Offline'}
              </span>
            </div>
            <div>
              <p className="label-text">ESP32</p>
              <div className="flex items-center gap-2 mt-1">
                {isConnected
                  ? <Wifi size={18} style={{ color: '#1fb65f' }} />
                  : <WifiOff size={18} className="text-slate-500" />}
                <p className={`text-lg font-bold font-poppins ${mqttMeta.color}`}>
                  {mqttMeta.label}
                </p>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {lastUpdated ? `Update: ${formatTimeAgo(lastUpdated)}` : 'Belum ada data'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Summary chips */}
      <motion.div {...fadeUp(0.25)}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatChip icon={Activity}      label="Sensor Aktif" value={sensorAktif != null ? `${sensorAktif} aktif` : '—'} color="text-temp" />
          <StatChip icon={Droplets}      label="Status Siram" value={status ?? '—'} color={pumpState === 'on' ? 'text-humid' : 'text-slate-400'} />
          <StatChip icon={Zap}           label="Mode Sistem"  value={modeStatus ?? '—'} color="text-yellow-400" />

          {/* ── Peringatan card — bisa diklik ── */}
          <motion.div
            whileTap={{ scale: 0.96 }}
            onClick={() => setShowAlertModal(true)}
            className="flex items-center gap-2.5 rounded-2xl px-4 py-3 cursor-pointer transition-all"
            style={alerts.length > 0 ? {
              background: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.3)',
              boxShadow: '0 0 16px rgba(239,68,68,0.1)',
            } : {
              background: 'rgba(31,182,95,0.08)',
              border: '1px solid rgba(31,182,95,0.2)',
            }}
          >
            {alerts.length > 0
              ? <AlertTriangle size={16} className="text-red-400 shrink-0" />
              : <CheckCircle  size={16} className="text-humid shrink-0" />
            }
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide leading-none">Peringatan</p>
              <p className={`text-sm font-bold leading-tight mt-0.5 ${alerts.length > 0 ? 'text-red-400' : 'text-humid'}`}>
                {alerts.length > 0 ? `${alerts.length} masalah` : 'Semua Normal'}
              </p>
            </div>
            <span className="text-[10px] text-slate-600 font-medium shrink-0">tap →</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Mini chart */}
      <motion.div {...fadeUp(0.3)} className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Grafik Real-time</h2>
          <span className="badge badge-green text-xs">Live</span>
        </div>
        <SensorChart
          data={recentData}
          lines={['suhu', 'kelembapan']}
          height={200}
          emptyMessage="Belum ada data — tunggu beberapa detik…"
        />
      </motion.div>

      {/* Alert Modal */}
      <AnimatePresence>
        {showAlertModal && (
          <AlertModal alerts={alerts} onClose={() => setShowAlertModal(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}
