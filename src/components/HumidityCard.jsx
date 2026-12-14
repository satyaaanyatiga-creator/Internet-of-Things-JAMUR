import { motion } from 'framer-motion'
import { Droplets } from 'lucide-react'
import { getConditionMeta } from '../utils/sensorStatus.js'

function CircleProgress({ value, size = 72, strokeWidth = 7 }) {
  const r      = (size - strokeWidth) / 2
  const circ   = 2 * Math.PI * r
  const pct    = Math.min(100, Math.max(0, (value / 100) * 100))
  const offset = circ - (pct / 100) * circ

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke="rgba(255,255,255,0.25)" strokeWidth={strokeWidth} />
      <motion.circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke="#ffffff" strokeWidth={strokeWidth} strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, ease: 'easeOut' }}
        style={{ filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.8))' }}
      />
    </svg>
  )
}

export default function HumidityCard({ value, condition = 'no-data', label = 'Kelembapan', className = '' }) {
  const meta       = getConditionMeta(condition)
  const displayVal = value != null && !isNaN(value) ? parseFloat(value).toFixed(1) : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card card-hover flex flex-col justify-between ${className}`}
      style={{
        background: 'linear-gradient(135deg, #1fb65f 0%, #0e7a3a 100%)',
        border: '1px solid rgba(31,182,95,0.4)',
        boxShadow: '0 8px 32px rgba(31,182,95,0.35)',
        minHeight: 180,
      }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.22)' }}>
          <Droplets size={22} className="text-white" />
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold"
          style={{ background: 'rgba(255,255,255,0.22)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}>
          {meta.label}
        </span>
      </div>

      {/* Value — same layout as TemperatureCard, circle beside number */}
      <div className="flex flex-col items-center justify-center flex-1 py-2">
        <p className="text-xs font-bold uppercase tracking-widest mb-2"
          style={{ color: 'rgba(255,255,255,0.7)' }}>{label}</p>

        {/* Circle + big number side by side */}
        <div className="flex items-center gap-3">
          {displayVal != null && (
            <div className="relative shrink-0">
              <CircleProgress value={parseFloat(displayVal)} />
              {/* inner % label */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[10px] font-bold text-white/80">%</span>
              </div>
            </div>
          )}
          <div className="flex items-end gap-0.5">
            <motion.span
              key={displayVal}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-5xl font-bold font-poppins text-white leading-none"
            >
              {displayVal ?? '—'}
            </motion.span>
            {displayVal != null && (
              <span className="text-2xl font-bold mb-1" style={{ color: 'rgba(255,255,255,0.8)' }}>%</span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      {displayVal != null ? (
        <div className="w-full h-2 rounded-full overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.25)' }}>
          <motion.div className="h-full rounded-full"
            style={{ background: '#ffffff', boxShadow: '0 0 8px rgba(255,255,255,0.7)' }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, parseFloat(displayVal))}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      ) : <div className="h-2" />}
    </motion.div>
  )
}
