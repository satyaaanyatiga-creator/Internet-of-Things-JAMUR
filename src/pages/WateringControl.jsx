import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Droplets, AlertCircle, Cpu, Lock, Info } from 'lucide-react'
import PumpControl from '../components/PumpControl.jsx'
import MushroomAnimation from '../components/MushroomAnimation.jsx'
import { useSensorData } from '../hooks/useSensorData.js'
import { useDashboardStore } from '../store/useDashboardStore.js'
import { useAuthStore } from '../store/useAuthStore.js'
import {
  publishPompaOn, publishPompaOff,
  publishModeAuto, publishModeTerjadwal, publishModeDefault
} from '../mqtt/mqttHandler.js'
import { formatDuration, formatTimeAgo } from '../utils/formatData.js'
import { MODE_INFO } from '../mqtt/mqttTopics.js'

function ConfirmModal({ title, message, onConfirm, onCancel, confirmLabel, danger = false }) {
  return (
    <motion.div
      initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale:0.9, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:0.9, opacity:0 }}
        className="card shadow-card-hover max-w-sm w-full"
        style={{ border:`1px solid ${danger ? 'rgba(239,68,68,0.3)' : 'rgba(31,182,95,0.3)'}` }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: danger ? 'rgba(239,68,68,0.1)' : 'rgba(31,182,95,0.1)' }}>
            <AlertCircle size={28} className={danger ? 'text-red-400' : 'text-humid'} />
          </div>
          <h3 className="font-bold font-poppins text-white text-lg">{title}</h3>
          <p className="text-sm text-slate-400 font-medium leading-relaxed">{message}</p>
          <div className="flex gap-3 w-full mt-2">
            <button onClick={onCancel} className="btn-secondary flex-1">Batal</button>
            <button onClick={onConfirm}
              className="flex-1 font-bold px-6 py-3 rounded-2xl active:scale-95 transition-all"
              style={danger
                ? { background:'linear-gradient(135deg,#ef4444,#dc2626)', color:'#fff' }
                : { background:'linear-gradient(135deg,#1fb65f,#0e7a3a)', color:'#fff' }
              }>
              {confirmLabel}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2.5"
      style={{ borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
      <span className="text-sm text-slate-500 font-medium">{label}</span>
      <span className="text-sm font-bold text-white">{value ?? '—'}</span>
    </div>
  )
}

function ModeButton({ label, active, onClick, color, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex-1 py-2.5 px-2 rounded-xl font-bold text-xs sm:text-sm transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
      style={active ? {
        background: `linear-gradient(135deg, ${color}, ${color}99)`,
        color: '#fff',
        boxShadow: `0 0 16px ${color}60`,
        border: `1px solid ${color}`,
      } : {
        background: 'rgba(255,255,255,0.05)',
        color: '#475569',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {label}
    </button>
  )
}

export default function WateringControl() {
  const [confirmAction, setConfirmAction] = useState(null)

  const {
    pumpState, modeStatus, durasiOn, jedaOff,
    durasiOnStatus, jedaOffStatus, status,
    esp32State, mushroomMood, isDemo, mqttStatus, lastUpdated,
    statusRh, targetSuhu,
  } = useSensorData()

  const addNotification = useDashboardStore(s => s.addNotification)
  const isAdmin    = useAuthStore(s => s.profile?.role === 'admin')
  const isConnected = mqttStatus === 'connected'
  const canControl  = (isConnected || isDemo) && isAdmin

  // Mode yang sedang aktif (dari ESP32)
  const currentMode = (modeStatus ?? 'DEFAULT').toUpperCase()
  const modeInfo    = MODE_INFO[currentMode] ?? MODE_INFO.DEFAULT

  const ACTIONS = {
    pompa_on:   { title:'Nyalakan Pompa?',      message:'Pompa nyala manual, mati otomatis setelah 10 menit.',       confirmLabel:'💧 ON',       danger:false, fn: publishPompaOn      },
    pompa_off:  { title:'Matikan Pompa?',       message:'Pompa akan dimatikan.',                                      confirmLabel:'⏸ OFF',       danger:true,  fn: publishPompaOff     },
    auto:       { title:'Mode AUTO?',           message:'Siram 2 menit jika suhu > target & RH < 90%, jeda 15 menit.',confirmLabel:'⚙️ AUTO',     danger:false, fn: publishModeAuto     },
    terjadwal:  { title:'Mode TERJADWAL?',      message:'Pompa bergantian ON/OFF sesuai Durasi dan Jeda (menit).',    confirmLabel:'⏱ TERJADWAL', danger:false, fn: publishModeTerjadwal },
    default:    { title:'Mode DEFAULT?',        message:'Kembali ke jadwal 04.00, 11.00, 16.00, 21.00.',             confirmLabel:'📅 DEFAULT',   danger:false, fn: publishModeDefault   },
  }

  function handleAction(key) {
    if (!isAdmin) return
    setConfirmAction(key)
  }

  function executeAction() {
    if (!confirmAction) return
    if (!canControl) {
      addNotification({ type:'warning', message:'Tidak dapat mengirim perintah — MQTT tidak terhubung' })
      setConfirmAction(null)
      return
    }
    ACTIONS[confirmAction].fn()
    addNotification({ type:'info', message:`Perintah "${confirmAction.toUpperCase()}" dikirim ke ESP32` })
    setConfirmAction(null)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold font-poppins text-white">Watering Control</h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
          Kontrol pompa dan mode operasi sistem penyiraman
        </p>
      </div>

      {/* Role banner */}
      {!isAdmin && (
        <div className="rounded-2xl px-4 py-3 flex items-center gap-3"
          style={{ background:'rgba(168,85,247,0.1)', border:'1px solid rgba(168,85,247,0.25)' }}>
          <Lock size={16} className="text-purple-400 shrink-0" />
          <p className="text-sm text-purple-300 font-medium">
            Mode <strong>User</strong> — hanya bisa melihat status. Login sebagai Admin untuk kontrol.
          </p>
        </div>
      )}

      {/* Not connected */}
      {isAdmin && !canControl && (
        <div className="rounded-2xl px-4 py-3 flex items-center gap-3"
          style={{ background:'rgba(251,146,60,0.1)', border:'1px solid rgba(251,146,60,0.25)' }}>
          <AlertCircle size={16} className="text-orange-400 shrink-0" />
          <p className="text-sm text-orange-300 font-medium">MQTT tidak terhubung.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Kontrol card */}
        <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} className="card flex flex-col gap-5">

          {/* Pump visual */}
          <div className="flex items-center justify-between">
            <h2 className="section-title">Kontrol Pompa</h2>
            <span className={`badge ${pumpState === 'on' ? 'badge-green' : 'badge-gray'}`}>
              {pumpState === 'on' ? '● Aktif' : '● Idle'}
            </span>
          </div>

          <PumpControl
            pumpState={pumpState}
            onTurnOn={() => handleAction('pompa_on')}
            onTurnOff={() => handleAction('pompa_off')}
            disabled={!canControl}
          />

          {/* Mode operasi */}
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop:16 }}>
            <div className="flex items-center justify-between mb-3">
              <p className="label-text">Mode Operasi</p>
              {/* Info mode aktif */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold"
                style={{ background:`${modeInfo.color}18`, color: modeInfo.color, border:`1px solid ${modeInfo.color}40` }}>
                {modeInfo.label}
              </div>
            </div>

            {/* Mode info box */}
            <div className="rounded-xl px-3 py-2 mb-3 flex items-start gap-2"
              style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
              <Info size={12} className="text-slate-500 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-500 leading-relaxed">{modeInfo.desc}</p>
            </div>

            {/* Mode buttons */}
            <div className="flex gap-2">
              <ModeButton label="AUTO"       active={currentMode==='AUTO'}       color="#1fb65f" onClick={() => handleAction('auto')}      disabled={!isAdmin} />
              <ModeButton label="TERJADWAL"  active={currentMode==='TERJADWAL'}  color="#4cc7f4" onClick={() => handleAction('terjadwal')} disabled={!isAdmin} />
              <ModeButton label="DEFAULT"    active={currentMode==='DEFAULT'}    color="#a78bfa" onClick={() => handleAction('default')}   disabled={!isAdmin} />
            </div>
          </div>
        </motion.div>

        {/* Status + mascot */}
        <div className="space-y-4">
          <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.05 }}
            className="card flex flex-col items-center py-5 gap-2">
            <MushroomAnimation mood={mushroomMood} size={80} showLabel />
          </motion.div>

          <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.1 }} className="card">
            <h2 className="section-title mb-3">Info Sistem</h2>
            <div>
              <InfoRow label="Status Pompa"  value={status} />
              <InfoRow label="Mode"          value={modeStatus} />
              <InfoRow label="Status RH"     value={statusRh} />
              <InfoRow label="Target Suhu"   value={targetSuhu != null ? `${targetSuhu}°C` : '—'} />
              <InfoRow label="Durasi ON"     value={durasiOn != null ? `${durasiOn} menit` : '—'} />
              <InfoRow label="Jeda OFF"      value={jedaOff  != null ? `${jedaOff} menit`  : '—'} />
              <InfoRow label="ESP32"         value={esp32State === 'online' ? '🟢 Online' : '🔴 Offline'} />
              <InfoRow label="Update"        value={formatTimeAgo(lastUpdated)} />
            </div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {confirmAction && (
          <ConfirmModal
            {...ACTIONS[confirmAction]}
            onConfirm={executeAction}
            onCancel={() => setConfirmAction(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
