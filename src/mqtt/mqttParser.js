// ============================================================
// MQTT Payload Parser
// Handles string, numeric, and JSON payloads gracefully.
// ============================================================

/**
 * Parse a raw MQTT payload Buffer/string into a usable value.
 * Returns the parsed value and the raw string for debugging.
 */
export function parsePayload(topic, payloadBuffer) {
  const raw = payloadBuffer?.toString?.() ?? String(payloadBuffer)

  // Try JSON first
  if (raw.trim().startsWith('{') || raw.trim().startsWith('[')) {
    try {
      return { value: JSON.parse(raw), raw, type: 'json' }
    } catch {
      // fall through
    }
  }

  // Try numeric
  const num = parseFloat(raw)
  if (!isNaN(num) && raw.trim() !== '') {
    return { value: num, raw, type: 'number' }
  }

  // Plain string
  return { value: raw.trim(), raw, type: 'string' }
}

/**
 * Map a parsed MQTT message to the matching store field.
 * Returns an object with { field, value } or null if unmapped.
 */
export function mapTopicToField(topic, parsed) {
  const { value } = parsed

  const map = {
    'tanaman/demo_4827/koneksi':          { field: 'koneksi',       cast: 'string' },
    'tanaman/demo_4827/peringatan':       { field: 'peringatan',    cast: 'string' },
    'tanaman/demo_4827/pompa':            { field: 'pompa',         cast: 'string' },
    'tanaman/demo_4827/mode_status':      { field: 'modeStatus',    cast: 'string' },
    'tanaman/demo_4827/durasi_on':        { field: 'durasiOn',      cast: 'number' },
    'tanaman/demo_4827/durasi_on_status': { field: 'durasiOnStatus',cast: 'string' },
    'tanaman/demo_4827/jeda_off':         { field: 'jedaOff',       cast: 'number' },
    'tanaman/demo_4827/jeda_off_status':  { field: 'jedaOffStatus', cast: 'string' },
    'tanaman/demo_4827/status_rh':        { field: 'statusRh',      cast: 'string' },
    'tanaman/demo_4827/status':           { field: 'status',        cast: 'string' },
    'tanaman/demo_4827/suhu':             { field: 'suhu',          cast: 'number' },
    'tanaman/demo_4827/kelembapan':       { field: 'kelembapan',    cast: 'number' },
    'tanaman/demo_4827/sensor_aktif':     { field: 'sensorAktif',   cast: 'number' },
    'tanaman/demo_4827/suhu1':            { field: 'suhu1',         cast: 'number' },
    'tanaman/demo_4827/suhu2':            { field: 'suhu2',         cast: 'number' },
    'tanaman/demo_4827/suhu3':            { field: 'suhu3',         cast: 'number' },
    'tanaman/demo_4827/kelembapan1':      { field: 'kelembapan1',   cast: 'number' },
    'tanaman/demo_4827/kelembapan2':      { field: 'kelembapan2',   cast: 'number' },
    'tanaman/demo_4827/kelembapan3':      { field: 'kelembapan3',   cast: 'number' },
    'tanaman/demo_4827/target_suhu':      { field: 'targetSuhu',    cast: 'number' },
  }

  const entry = map[topic]
  if (!entry) return null

  let castedValue = value
  if (entry.cast === 'number') {
    const n = parseFloat(value)
    castedValue = isNaN(n) ? null : n
  }

  return { field: entry.field, value: castedValue }
}
