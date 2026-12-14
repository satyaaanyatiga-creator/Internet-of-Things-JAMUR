import { motion, AnimatePresence } from 'framer-motion'
import { Droplets, Power, PowerOff, Loader2 } from 'lucide-react'

function WaterStream() {
  return (
    <div className="flex gap-2 justify-center mt-2 h-10 relative overflow-visible">
      {[0, 1, 2, 3].map(i => (
        <motion.div
          key={i}
          className="w-1.5 rounded-full bg-blue-400"
          initial={{ height: 0, y: 0, opacity: 0 }}
          animate={{ height: [0, 28, 28, 0], y: [0, 0, 20, 36], opacity: [0, 1, 0.8, 0] }}
          transition={{ duration: 1, delay: i * 0.22, repeat: Infinity, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}

export default function PumpControl({ pumpState, onTurnOn, onTurnOff, disabled = false }) {
  const isOn      = pumpState === 'on'
  const isUnknown = pumpState === 'unknown'

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Visual pump indicator */}
      <div className={`relative w-28 h-28 rounded-full flex items-center justify-center transition-all duration-500
        ${isOn
          ? 'bg-green-100 pump-glow'
          : 'bg-cream-200'
        }`}
      >
        <Droplets
          size={44}
          className={`transition-all duration-500 ${
            isOn ? 'text-green-600' : 'text-sage-400'
          }`}
        />
        {isOn && <WaterStream />}
        {/* Outer ring */}
        <div className={`absolute inset-0 rounded-full border-4 transition-all duration-500 ${
          isOn ? 'border-green-300' : 'border-cream-300'
        }`} />
      </div>

      {/* Status label */}
      <div className="text-center">
        <motion.p
          key={pumpState}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`text-xl font-bold font-poppins ${
            isOn ? 'text-green-600' : isUnknown ? 'text-gray-400' : 'text-sage-500'
          }`}
        >
          {isOn ? '💧 WATERING' : isUnknown ? '— UNKNOWN' : '⏸ IDLE'}
        </motion.p>
        <p className="text-xs text-sage-400 mt-0.5 font-medium">
          {isOn ? 'Pompa sedang aktif' : isUnknown ? 'Menunggu data ESP32' : 'Pompa tidak aktif'}
        </p>
      </div>

      {/* Buttons */}
      <div className="flex gap-4">
        <button
          onClick={onTurnOn}
          disabled={disabled || isOn}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm
                      transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
                      ${isOn
                        ? 'bg-green-500 text-white shadow-soft cursor-default'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
        >
          <Power size={16} />
          ON
        </button>

        <button
          onClick={onTurnOff}
          disabled={disabled || !isOn}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm
                      transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
                      ${!isOn && !isUnknown
                        ? 'bg-red-100 text-red-600 cursor-default'
                        : 'bg-red-50 text-red-500 hover:bg-red-100'
                      }`}
        >
          <PowerOff size={16} />
          OFF
        </button>
      </div>

      {/* Warning when disabled */}
      <AnimatePresence>
        {disabled && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-xs text-orange-500 font-medium text-center"
          >
            ⚠️ Kontrol manual dinonaktifkan dalam mode AUTO
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
