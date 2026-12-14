// ── Temperature condition ─────────────────────────────────────────────────────
export function getSensorCondition(value, settings = {}, type = 'suhu') {
  if (value == null || isNaN(value)) return 'no-data'
  const {
    suhuMin        = 20,
    suhuMax        = 32,
    suhuWarningMin = 22,
    suhuWarningMax = 30,
  } = settings
  if (type === 'suhu') {
    if (value < suhuMin)        return 'critical-low'
    if (value < suhuWarningMin) return 'low'
    if (value > suhuMax)        return 'critical-high'
    if (value > suhuWarningMax) return 'warning-high'
    return 'ideal'
  }
  return 'ideal'
}

// ── Humidity condition ────────────────────────────────────────────────────────
export function getHumidityCondition(value, settings = {}) {
  if (value == null || isNaN(value)) return 'no-data'
  const {
    rhMin        = 70,
    rhMax        = 95,
    rhWarningMin = 75,
    rhWarningMax = 90,
  } = settings
  if (value < rhMin)        return 'critical'
  if (value < rhWarningMin) return 'low'
  if (value > rhMax)        return 'high'
  if (value > rhWarningMax) return 'warning-high'
  return 'ideal'
}

// ── Pump state ────────────────────────────────────────────────────────────────
export function getPumpState(pompa, status) {
  if (!pompa && !status) return 'unknown'
  const combined = `${pompa ?? ''} ${status ?? ''}`.toUpperCase()
  if (combined.includes('ON') || combined.includes('WATERING') || combined.includes('ACTIVE')) return 'on'
  if (combined.includes('OFF') || combined.includes('IDLE') || combined.includes('STOP')) return 'off'
  return 'unknown'
}

// ── ESP32 state ───────────────────────────────────────────────────────────────
export function getEsp32State(koneksi, lastUpdated, mqttStatus) {
  if (mqttStatus !== 'connected') return 'offline'
  if (!koneksi && !lastUpdated) return 'unknown'
  const stale = lastUpdated ? (Date.now() - lastUpdated) > 60_000 : true
  if (koneksi) {
    const val = String(koneksi).toLowerCase()
    if (val.includes('online') || val.includes('connect') || val === '1' || val === 'true') return 'online'
    if (val.includes('offline') || val.includes('disconnect') || val === '0' || val === 'false') return 'offline'
  }
  return stale ? 'offline' : 'online'
}

// ── UI meta ───────────────────────────────────────────────────────────────────
export const CONDITION_META = {
  'ideal':         { label: 'Normal',         color: 'text-green-600',  bg: 'bg-green-50',   badge: 'badge-green'  },
  'low':           { label: 'Rendah',         color: 'text-blue-600',   bg: 'bg-blue-50',    badge: 'badge-blue'   },
  'critical-low':  { label: 'Kritis Rendah',  color: 'text-blue-700',   bg: 'bg-blue-100',   badge: 'badge-blue'   },
  'warning-high':  { label: 'Agak Tinggi',    color: 'text-orange-600', bg: 'bg-orange-50',  badge: 'badge-yellow' },
  'critical-high': { label: 'Kritis Tinggi',  color: 'text-red-600',    bg: 'bg-red-50',     badge: 'badge-red'    },
  'critical':      { label: 'Kritis',         color: 'text-red-600',    bg: 'bg-red-50',     badge: 'badge-red'    },
  'high':          { label: 'Terlalu Tinggi', color: 'text-blue-600',   bg: 'bg-blue-50',    badge: 'badge-blue'   },
  'no-data':       { label: 'Tidak Ada Data', color: 'text-gray-400',   bg: 'bg-gray-50',    badge: 'badge-gray'   },
  'offline':       { label: 'Offline',        color: 'text-gray-400',   bg: 'bg-gray-50',    badge: 'badge-gray'   },
  'online':        { label: 'Online',         color: 'text-green-600',  bg: 'bg-green-50',   badge: 'badge-green'  },
  'unknown':       { label: 'Unknown',        color: 'text-gray-400',   bg: 'bg-gray-50',    badge: 'badge-gray'   },
}

export function getConditionMeta(condition) {
  return CONDITION_META[condition] ?? CONDITION_META['no-data']
}

export function getMqttStatusMeta(status) {
  switch (status) {
    case 'connected':    return { label: 'Connected',    color: 'text-green-600',  dot: 'bg-green-500'  }
    case 'connecting':   return { label: 'Connecting…',  color: 'text-yellow-600', dot: 'bg-yellow-400' }
    case 'disconnected': return { label: 'Disconnected', color: 'text-gray-400',   dot: 'bg-gray-400'   }
    case 'error':        return { label: 'Error',        color: 'text-red-500',    dot: 'bg-red-500'    }
    default:             return { label: 'Unknown',      color: 'text-gray-400',   dot: 'bg-gray-400'   }
  }
}
