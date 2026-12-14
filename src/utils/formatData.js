import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'

// ── Number formatting ─────────────────────────────────────────────────────────

export function formatTemp(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—'
  return `${parseFloat(value).toFixed(decimals)}°C`
}

export function formatHumidity(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—'
  return `${parseFloat(value).toFixed(decimals)}%`
}

export function formatNumber(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—'
  return parseFloat(value).toFixed(decimals)
}

export function formatDuration(seconds) {
  if (seconds == null || isNaN(seconds)) return '—'
  const s = parseInt(seconds)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  const rem = s % 60
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`
}

// ── Date / time ───────────────────────────────────────────────────────────────

export function formatTimestamp(ts) {
  if (!ts) return '—'
  try {
    return format(new Date(ts), 'dd MMM yyyy, HH:mm:ss', { locale: id })
  } catch {
    return '—'
  }
}

export function formatTimeShort(ts) {
  if (!ts) return '—'
  try {
    return format(new Date(ts), 'HH:mm:ss')
  } catch {
    return '—'
  }
}

export function formatTimeAgo(ts) {
  if (!ts) return '—'
  try {
    return formatDistanceToNow(new Date(ts), { addSuffix: true, locale: id })
  } catch {
    return '—'
  }
}

export function formatChartTime(ts) {
  if (!ts) return ''
  try {
    return format(new Date(ts), 'HH:mm')
  } catch {
    return ''
  }
}

export function formatDateOnly(ts) {
  if (!ts) return '—'
  try {
    return format(new Date(ts), 'EEEE, dd MMMM yyyy', { locale: id })
  } catch {
    return '—'
  }
}

// ── Chart data helpers ────────────────────────────────────────────────────────

/**
 * Filter history to the last N milliseconds.
 */
export function filterHistory(history, ms) {
  if (!history?.length) return []
  const cutoff = Date.now() - ms
  return history.filter(h => h.ts >= cutoff)
}

export const TIME_RANGES = {
  REALTIME:  { label: 'Real-time',    ms: 5  * 60 * 1000 },
  HOUR_1:    { label: 'Last 1 Hour',  ms: 60 * 60 * 1000 },
  HOUR_6:    { label: 'Last 6 Hours', ms: 6  * 60 * 60 * 1000 },
  HOUR_24:   { label: 'Last 24 Hours',ms: 24 * 60 * 60 * 1000 },
  TODAY:     { label: 'Today',        ms: 24 * 60 * 60 * 1000 },
  DAYS_7:    { label: 'Last 7 Days',  ms: 7  * 24 * 60 * 60 * 1000 },
  DAYS_30:   { label: 'Last 30 Days', ms: 30 * 24 * 60 * 60 * 1000 },
}

/**
 * Map history entries to Recharts-friendly format.
 */
export function toChartData(history, fields = ['suhu', 'kelembapan']) {
  return history.map(h => ({
    time: formatChartTime(h.ts),
    ts: h.ts,
    ...fields.reduce((acc, f) => ({ ...acc, [f]: h[f] }), {}),
  }))
}
