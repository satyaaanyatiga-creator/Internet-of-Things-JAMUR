import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Settings2, Save, AlertCircle, CheckCircle, Thermometer, Droplets, Clock, Timer, Lock } from 'lucide-react'
import { useSensorData } from '../hooks/useSensorData.js'
import { useDashboardStore } from '../store/useDashboardStore.js'
import { useAuthStore } from '../store/useAuthStore.js'
import { publishDurasiOn, publishJedaOff, publishTargetSuhu, publishMode } from '../mqtt/mqttHandler.js'
import { formatDuration } from '../utils/formatData.js'

function SettingRow({ icon: Icon, label, description, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 py-4"
      style={{ borderBottom: '1px solid rgba(76,199,244,0.08)' }}>
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'rgba(76,199,244,0.1)' }}>
          <Icon size={16} style={{ color: '#4cc7f4' }} />
        </div>
        <div>
          <p className="text-sm font-bold text-white">{label}</p>
          {description && <p className="text-xs text-slate-500 font-medium mt-0.5">{description}</p>}
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function NumberInput({ value, onChange, min, max, unit = '', step = 1 }) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(parseFloat(Math.max(min, value - step).toFixed(1)))}
        className="w-9 h-9 rounded-xl font-bold text-white transition-all active:scale-95 flex items-center justify-center text-lg"
        style={{ background: 'rgba(76,199,244,0.15)', border: '1px solid rgba(76,199,244,0.2)' }}
      >−</button>
      <div className="rounded-xl px-4 py-2 min-w-[80px] text-center"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(76,199,244,0.2)' }}>
        <span className="font-bold text-white tabular-nums">{value}</span>
        {unit && <span className="text-slate-400 text-xs ml-1">{unit}</span>}
      </div>
      <button
        onClick={() => onChange(parseFloat(Math.min(max, value + step).toFixed(1)))}
        className="w-9 h-9 rounded-xl font-bold text-white transition-all active:scale-95 flex items-center justify-center text-lg"
        style={{ background: 'rgba(76,199,244,0.15)', border: '1px solid rgba(76,199,244,0.2)' }}
      >+</button>
    </div>
  )
}

export default function AutomaticSettings() {
  const {
    modeStatus, durasiOn, jedaOff, targetSuhu,
    statusRh, status, mqttStatus, isDemo,
  } = useSensorData()

  const settings        = useDashboardStore(s => s.settings)
  const updateSettings  = useDashboardStore(s => s.updateSettings)
  const addNotification = useDashboardStore(s => s.addNotification)
  const isAdmin = useAuthStore(s => s.profile?.role === 'admin')

  // ── Ambil nilai dari settings store (persisted) sebagai default ──
  // Prioritas: MQTT data (paling fresh) > settings store > fallback number
  const [localDurasiOn,   setLocalDurasiOn]   = useState(settings.durasiOn   ?? 1)
  const [localJedaOff,    setLocalJedaOff]    = useState(settings.jedaOff    ?? 1)
  const [localTargetSuhu, setLocalTargetSuhu] = useState(settings.targetSuhu ?? 30)
  const [saved, setSaved] = useState(false)

  // Sync dari MQTT jika data baru datang (hanya update sekali saat mount/ada data)
  useEffect(() => {
    if (durasiOn != null) {
      setLocalDurasiOn(durasiOn)
      updateSettings({ durasiOn })
    }
  }, [durasiOn])

  useEffect(() => {
    if (jedaOff != null) {
      setLocalJedaOff(jedaOff)
      updateSettings({ jedaOff })
    }
  }, [jedaOff])

  useEffect(() => {
    if (targetSuhu != null) {
      setLocalTargetSuhu(targetSuhu)
      updateSettings({ targetSuhu })
    }
  }, [targetSuhu])

  // Simpan perubahan lokal ke store saat user ganti nilai
  function handleDurasiChange(v) {
    setLocalDurasiOn(v)
    updateSettings({ durasiOn: v })
  }
  function handleJedaChange(v) {
    setLocalJedaOff(v)
    updateSettings({ jedaOff: v })
  }
  function handleTargetChange(v) {
    setLocalTargetSuhu(v)
    updateSettings({ targetSuhu: v })
  }

  const isConnected = mqttStatus === 'connected'
  const canSend     = (isConnected || isDemo) && isAdmin

  function handleSave() {
    if (!canSend) {
      addNotification({ type: 'warning', message: 'Tidak dapat menyimpan — MQTT tidak terhubung' })
      return
    }
    publishDurasiOn(localDurasiOn)
    publishJedaOff(localJedaOff)
    publishTargetSuhu(localTargetSuhu)
    // Simpan ke store (localStorage)
    updateSettings({ durasiOn: localDurasiOn, jedaOff: localJedaOff, targetSuhu: localTargetSuhu })
    addNotification({ type: 'success', message: '✅ Pengaturan dikirim ke ESP32 & disimpan' })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  function handleSetMode(mode) {
    if (!canSend) {
      addNotification({ type: 'warning', message: 'MQTT tidak terhubung' })
      return
    }
    publishMode(mode)
    updateSettings({ lastMode: mode })
    addNotification({ type: 'info', message: `Mode diubah ke ${mode}` })
  }

  const isAuto = typeof modeStatus === 'string'
    ? modeStatus.toUpperCase() === 'AUTO'
    : (settings.lastMode ?? 'AUTO') === 'AUTO'

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold font-poppins text-white">Automatic Settings</h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
          Konfigurasi tersimpan otomatis — tidak hilang saat refresh
        </p>
      </div>

      {!isAdmin && (
        <div className="rounded-2xl px-4 py-3 flex items-center gap-3"
          style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)' }}>
          <Lock size={16} className="text-purple-400 shrink-0" />
          <p className="text-sm text-purple-300 font-medium">
            Kamu login sebagai <strong>User</strong> — pengaturan hanya bisa diubah oleh Admin.
          </p>
        </div>
      )}

      {isAdmin && !canSend && (
        <div className="rounded-2xl px-4 py-3 flex items-center gap-3"
          style={{ background: 'rgba(251,146,60,0.1)', border: '1px solid rgba(251,146,60,0.3)' }}>
          <AlertCircle size={16} className="text-orange-400 shrink-0" />
          <p className="text-xs text-orange-300 font-medium">
            MQTT tidak terhubung. Nilai perubahan tetap tersimpan di browser, tapi belum dikirim ke ESP32.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Settings form */}
        <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} className="card lg:col-span-2">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(76,199,244,0.1)' }}>
              <Settings2 size={16} style={{ color: '#4cc7f4' }} />
            </div>
            <h2 className="section-title">Parameter Sistem</h2>
          </div>

          <SettingRow icon={Clock} label="Durasi Pompa ON"
            description="Berapa lama pompa menyala setiap siklus (menit, 1–180)">
            <NumberInput value={localDurasiOn} onChange={handleDurasiChange}
              min={1} max={180} step={1} unit="menit" />
          </SettingRow>

          <SettingRow icon={Timer} label="Jeda Pompa OFF"
            description="Waktu tunggu antar siklus penyiraman (menit, 1–1440)">
            <NumberInput value={localJedaOff} onChange={handleJedaChange}
              min={1} max={1440} step={1} unit="menit" />
          </SettingRow>

          <SettingRow icon={Thermometer} label="Target Suhu"
            description="Suhu target lingkungan greenhouse (°C)">
            <NumberInput value={localTargetSuhu} onChange={handleTargetChange}
              min={15} max={40} step={0.5} unit="°C" />
          </SettingRow>

          <SettingRow icon={Settings2} label="Mode Operasi"
            description="AUTO: sistem otomatis | MANUAL: kontrol pengguna">
            <div className="flex gap-2">
              <button onClick={() => handleSetMode('AUTO')}
                className="px-5 py-2 rounded-xl font-bold text-sm transition-all active:scale-95"
                style={isAuto ? {
                  background: 'linear-gradient(135deg,#1fb65f,#0e7a3a)',
                  color: '#fff', boxShadow: '0 0 16px rgba(31,182,95,0.4)'
                } : { background: 'rgba(255,255,255,0.05)', color: '#64748b', border: '1px solid rgba(255,255,255,0.08)' }}>
                AUTO
              </button>
              <button onClick={() => handleSetMode('MANUAL')}
                className="px-5 py-2 rounded-xl font-bold text-sm transition-all active:scale-95"
                style={!isAuto ? {
                  background: 'linear-gradient(135deg,#4cc7f4,#1a7fab)',
                  color: '#fff', boxShadow: '0 0 16px rgba(76,199,244,0.4)'
                } : { background: 'rgba(255,255,255,0.05)', color: '#64748b', border: '1px solid rgba(255,255,255,0.08)' }}>
                MANUAL
              </button>
            </div>
          </SettingRow>

          {/* Save */}
          <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <button onClick={handleSave}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm transition-all active:scale-95"
              style={saved ? {
                background: 'linear-gradient(135deg,#1fb65f,#0e7a3a)',
                color: '#fff', boxShadow: '0 0 20px rgba(31,182,95,0.4)'
              } : {
                background: 'linear-gradient(135deg,#4cc7f4,#1a7fab)',
                color: '#fff', boxShadow: '0 0 20px rgba(76,199,244,0.3)'
              }}>
              {saved ? <CheckCircle size={16} /> : <Save size={16} />}
              {saved ? 'Tersimpan!' : 'Simpan & Kirim ke ESP32'}
            </button>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              💾 Nilai otomatis tersimpan di browser saat diubah<br/>
              ⚠️ Format payload belum diverifikasi dengan firmware
            </p>
          </div>
        </motion.div>

        {/* Status panel */}
        <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.08 }} className="card">
          <h2 className="section-title mb-4">Status Saat Ini</h2>
          <div className="space-y-2">
            {[
              { label: 'MODE',         value: modeStatus ?? settings.lastMode ?? '—',  icon: Settings2,  color: '#a78bfa' },
              { label: 'STATUS POMPA', value: status ?? '—',                            icon: Droplets,   color: '#4cc7f4' },
              { label: 'DURASI ON',    value: durasiOn != null ? formatDuration(durasiOn) : formatDuration(localDurasiOn), icon: Clock, color: '#1fb65f' },
              { label: 'JEDA OFF',     value: jedaOff != null ? formatDuration(jedaOff) : formatDuration(localJedaOff),   icon: Timer, color: '#fb923c' },
              { label: 'TARGET SUHU',  value: `${localTargetSuhu}°C`,                  icon: Thermometer,color: '#f87171' },
              { label: 'STATUS RH',    value: statusRh ?? '—',                         icon: Droplets,   color: '#38bdf8' },
            ].map(item => {
              const Icon = item.icon
              return (
                <div key={item.label} className="flex items-center gap-3 rounded-2xl px-4 py-3"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <Icon size={15} style={{ color: item.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">{item.label}</p>
                    <p className="text-sm font-bold text-white truncate">{item.value}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
