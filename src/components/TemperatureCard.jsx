import { motion } from 'framer-motion'
import { Thermometer } from 'lucide-react'
import { getConditionMeta } from '../utils/sensorStatus.js'

function ThermoBar({ value, min = 15, max = 40 }) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
  return (
    <div className="w-full h-2 rounded-full overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.25)' }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: '#ffffff', boxShadow: '0 0 8px rgba(255,255,255,0.7)' }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
    </div>
  )
}

export default function TemperatureCard({ value, condition = 'no-data', label = 'Suhu', className = '' }) {
  const meta       = getConditionMeta(condition)
  const displayVal = value != null && !isNaN(value) ? parseFloat(value).toFixed(1) : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card card-hover flex flex-col justify-between ${className}`}
      style={{
        background: 'linear-gradient(135deg, #4cc7f4 0%, #1a7fab 100%)',
        border: '1px solid rgba(76,199,244,0.4)',
        boxShadow: '0 8px 32px rgba(76,199,244,0.35)',
        minHeight: 180,
      }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.22)' }}>
          <Thermometer size={22} className="text-white" />
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold"
          style={{ background: 'rgba(255,255,255,0.22)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}>
          {meta.label}
        </span>
      </div>

      {/* Value — vertically centered */}
      <div className="flex flex-col items-center justify-center flex-1 py-2">
        <p className="text-xs font-bold uppercase tracking-widest mb-1"
          style={{ color: 'rgba(255,255,255,0.7)' }}>{label}</p>
        <div className="flex items-end gap-1">
          <motion.span
            key={displayVal}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-5xl font-bold font-poppins text-white leading-none"
          >
            {displayVal ?? '—'}
          </motion.span>
          {displayVal != null && (
            <span className="text-2xl font-bold mb-1" style={{ color: 'rgba(255,255,255,0.8)' }}>°C</span>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      {displayVal != null && <ThermoBar value={parseFloat(displayVal)} />}
      {displayVal == null && <div className="h-2" />}
    </motion.div>
  )
}
