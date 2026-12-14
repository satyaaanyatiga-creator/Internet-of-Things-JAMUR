import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Save, CheckCircle, Thermometer, Droplets
} from 'lucide-react'
import { useDashboardStore } from '../store/useDashboardStore.js'

function ThresholdInput({ label, value, onChange, unit, min, max, step = 0.5 }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm font-medium text-slate-300">{label}</span>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(Math.max(min, parseFloat((value - step).toFixed(1))))}
          className="w-8 h-8 rounded-xl font-bold text-white text-base transition-all active:scale-95 flex items-center justify-center"
          style={{ background: 'rgba(76,199,244,0.12)', border: '1px solid rgba(76,199,244,0.2)' }}
        >−</button>
        <span className="w-16 text-center font-bold text-white tabular-nums text-sm"
          style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '4px 0' }}>
          {value}{unit}
        </span>
        <button
          onClick={() => onChange(Math.min(max, parseFloat((value + step).toFixed(1))))}
          className="w-8 h-8 rounded-xl font-bold text-white text-base transition-all active:scale-95 flex items-center justify-center"
          style={{ background: 'rgba(76,199,244,0.12)', border: '1px solid rgba(76,199,244,0.2)' }}
        >+</button>
      </div>
    </div>
  )
}

export default function Settings() {
  const storeSettings  = useDashboardStore(s => s.settings)
  const updateSettings = useDashboardStore(s => s.updateSettings)
  const addNotification = useDashboardStore(s => s.addNotification)

  const [suhuMin,     setSuhuMin]     = useState(storeSettings.suhuMin)
  const [suhuMax,     setSuhuMax]     = useState(storeSettings.suhuMax)
  const [suhuWarnMin, setSuhuWarnMin] = useState(storeSettings.suhuWarningMin)
  const [suhuWarnMax, setSuhuWarnMax] = useState(storeSettings.suhuWarningMax)
  const [rhMin,       setRhMin]       = useState(storeSettings.rhMin)
  const [rhMax,       setRhMax]       = useState(storeSettings.rhMax)
  const [rhWarnMin,   setRhWarnMin]   = useState(storeSettings.rhWarningMin)
  const [rhWarnMax,   setRhWarnMax]   = useState(storeSettings.rhWarningMax)
  const [saved, setSaved] = useState(false)

  function handleSave() {
    updateSettings({
      suhuMin, suhuMax,
      suhuWarningMin: suhuWarnMin, suhuWarningMax: suhuWarnMax,
      rhMin, rhMax,
      rhWarningMin: rhWarnMin, rhWarningMax: rhWarnMax,
    })
    addNotification({ type: 'success', message: '✅ Ambang batas sensor disimpan' })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold font-poppins text-white">Settings</h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
          Konfigurasi ambang batas sensor — tersimpan otomatis
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Suhu */}
        <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} className="card space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(76,199,244,0.12)' }}>
              <Thermometer size={16} style={{ color: '#4cc7f4' }} />
            </div>
            <h2 className="section-title">Ambang Batas Suhu</h2>
          </div>
          <div className="space-y-3">
            <ThresholdInput label="Minimum Kritis"  value={suhuMin}     onChange={setSuhuMin}
              unit="°C" min={0}               max={suhuWarnMin - 0.5} />
            <ThresholdInput label="Minimum Warning" value={suhuWarnMin} onChange={setSuhuWarnMin}
              unit="°C" min={suhuMin + 0.5}   max={suhuWarnMax - 0.5} />
            <ThresholdInput label="Maximum Warning" value={suhuWarnMax} onChange={setSuhuWarnMax}
              unit="°C" min={suhuWarnMin + 0.5} max={suhuMax - 0.5} />
            <ThresholdInput label="Maximum Kritis"  value={suhuMax}     onChange={setSuhuMax}
              unit="°C" min={suhuWarnMax + 0.5} max={60} />
          </div>
        </motion.div>

        {/* Kelembapan */}
        <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.05 }} className="card space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(31,182,95,0.12)' }}>
              <Droplets size={16} style={{ color: '#1fb65f' }} />
            </div>
            <h2 className="section-title">Ambang Batas Kelembapan</h2>
          </div>
          <div className="space-y-3">
            <ThresholdInput label="Minimum Kritis"  value={rhMin}     onChange={setRhMin}
              unit="%" min={0}             max={rhWarnMin - 1} />
            <ThresholdInput label="Minimum Warning" value={rhWarnMin} onChange={setRhWarnMin}
              unit="%" min={rhMin + 1}     max={rhWarnMax - 1} />
            <ThresholdInput label="Maximum Warning" value={rhWarnMax} onChange={setRhWarnMax}
              unit="%" min={rhWarnMin + 1} max={rhMax - 1} />
            <ThresholdInput label="Maximum Kritis"  value={rhMax}     onChange={setRhMax}
              unit="%" min={rhWarnMax + 1} max={100} />
          </div>
        </motion.div>
      </div>

      {/* Save button */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.1 }}>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-8 py-3 rounded-2xl font-bold text-sm transition-all active:scale-95"
          style={saved ? {
            background: 'linear-gradient(135deg,#1fb65f,#0e7a3a)',
            color: '#fff', boxShadow: '0 0 20px rgba(31,182,95,0.4)'
          } : {
            background: 'linear-gradient(135deg,#4cc7f4,#1a7fab)',
            color: '#fff', boxShadow: '0 0 20px rgba(76,199,244,0.3)'
          }}
        >
          {saved ? <CheckCircle size={16} /> : <Save size={16} />}
          {saved ? 'Disimpan!' : 'Simpan Pengaturan'}
        </button>
      </motion.div>
    </div>
  )
}
