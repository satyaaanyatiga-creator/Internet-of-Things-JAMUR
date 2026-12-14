// ============================================================
// Supabase DB Service
// Semua operasi database terpusat di sini
// ============================================================
import { supabase } from './supabase.js'

// ── Sensor History ────────────────────────────────────────

/**
 * Insert satu baris sensor history
 * Dipanggil setiap kali MQTT kirim data baru
 */
export async function insertSensorHistory(data) {
  const { error } = await supabase.from('sensor_history').insert([{
    suhu:        data.suhu        ?? null,
    kelembapan:  data.kelembapan  ?? null,
    suhu1:       data.suhu1       ?? null,
    suhu2:       data.suhu2       ?? null,
    suhu3:       data.suhu3       ?? null,
    kelembapan1: data.kelembapan1 ?? null,
    kelembapan2: data.kelembapan2 ?? null,
    kelembapan3: data.kelembapan3 ?? null,
  }])
  if (error) console.error('[DB] insertSensorHistory:', error.message)
  return !error
}

/**
 * Ambil sensor history berdasarkan rentang waktu
 * @param {number} hours - berapa jam ke belakang
 * @param {number} limit - max baris
 */
export async function fetchSensorHistory(hours = 24, limit = 500) {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
  const { data, error } = await supabase
    .from('sensor_history')
    .select('*')
    .gte('created_at', since)
    .order('created_at', { ascending: true })
    .limit(limit)
  if (error) console.error('[DB] fetchSensorHistory:', error.message)
  return data ?? []
}

/**
 * Subscribe realtime ke sensor_history (untuk grafik live)
 */
export function subscribeSensorHistory(callback) {
  return supabase
    .channel('sensor_history_changes')
    .on('postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'sensor_history' },
      payload => callback(payload.new)
    )
    .subscribe()
}

// ── Activity Log ──────────────────────────────────────────

export async function insertActivity(type, message, icon = 'info') {
  const { error } = await supabase.from('activity_log').insert([{ type, message, icon }])
  if (error) console.error('[DB] insertActivity:', error.message)
}

export async function fetchActivityLog(limit = 100) {
  const { data, error } = await supabase
    .from('activity_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) console.error('[DB] fetchActivityLog:', error.message)
  return data ?? []
}

// ── Pump Events ───────────────────────────────────────────

export async function insertPumpEvent(status, mode = null, triggeredBy = 'auto') {
  const { error } = await supabase.from('pump_events').insert([{
    status,
    mode,
    triggered_by: triggeredBy,
  }])
  if (error) console.error('[DB] insertPumpEvent:', error.message)
}

export async function fetchPumpEvents(limit = 50) {
  const { data, error } = await supabase
    .from('pump_events')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) console.error('[DB] fetchPumpEvents:', error.message)
  return data ?? []
}

// ── User Profiles ─────────────────────────────────────────

export async function fetchAllUsers() {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) console.error('[DB] fetchAllUsers:', error.message)
  return data ?? []
}

export async function updateUserRole(userId, role) {
  const { error } = await supabase
    .from('user_profiles')
    .update({ role })
    .eq('id', userId)
  if (error) console.error('[DB] updateUserRole:', error.message)
  return !error
}
