import { motion } from 'framer-motion'
import { getConditionMeta } from '../utils/sensorStatus.js'

/**
 * Generic sensor value card.
 * Props: title, value, unit, icon, condition, subtitle, trend, accentColor
 */
export default function SensorCard({
  title,
  value,
  unit = '',
  icon: Icon,
  condition = 'no-data',
  subtitle,
  trend,
  accentColor = 'bg-sage-100',
  iconColor = 'text-forest-500',
  className = '',
}) {
  const meta = getConditionMeta(condition)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`card card-hover flex flex-col gap-4 ${className}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between">
        <div className={`w-11 h-11 rounded-2xl ${accentColor} flex items-center justify-center`}>
          {Icon && <Icon size={22} className={iconColor} />}
        </div>
        <span className={`badge ${meta.badge} text-xs`}>{meta.label}</span>
      </div>

      {/* Value */}
      <div>
        <p className="text-xs font-semibold text-sage-400 uppercase tracking-wider mb-1">{title}</p>
        <div className="flex items-end gap-1">
          <motion.span
            key={value}
            initial={{ opacity: 0.4, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-3xl font-bold font-poppins text-forest-500"
          >
            {value ?? '—'}
          </motion.span>
          {unit && (
            <span className="text-lg font-semibold text-sage-400 mb-0.5">{unit}</span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-sage-400 mt-1 font-medium">{subtitle}</p>
        )}
      </div>

      {/* Trend indicator */}
      {trend != null && (
        <div className="flex items-center gap-1.5">
          <div className={`w-full h-1.5 rounded-full bg-cream-300 overflow-hidden`}>
            <motion.div
              className={`h-full rounded-full ${
                condition === 'ideal' ? 'bg-green-400' :
                condition === 'critical' || condition === 'critical-high' || condition === 'critical-low'
                  ? 'bg-red-400' : 'bg-yellow-400'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.max(0, trend))}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <span className="text-xs text-sage-400 font-medium shrink-0">{Math.round(trend)}%</span>
        </div>
      )}
    </motion.div>
  )
}
