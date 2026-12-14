import { useMemo } from 'react'
import { useDashboardStore } from '../store/useDashboardStore.js'
import { getSensorCondition, getHumidityCondition, getPumpState, getEsp32State } from '../utils/sensorStatus.js'

/**
 * useSensorData — derived sensor state consumed by UI components.
 * Centralises all condition logic so components stay thin.
 */
export function useSensorData() {
  const store = useDashboardStore()

  const {
    suhu, kelembapan,
    suhu1, suhu2, suhu3,
    kelembapan1, kelembapan2, kelembapan3,
    targetSuhu, sensorAktif,
    koneksi, peringatan,
    pompa, modeStatus,
    durasiOn, jedaOff, durasiOnStatus, jedaOffStatus,
    statusRh, status,
    lastUpdated, isDemo, mqttStatus,
    sensorHistory, settings,
  } = store

  // ── Derived conditions ─────────────────────────────────────
  const tempCondition    = useMemo(() => getSensorCondition(suhu, settings, 'suhu'), [suhu, settings])
  const humidCondition   = useMemo(() => getHumidityCondition(kelembapan, settings), [kelembapan, settings])
  const pumpState        = useMemo(() => getPumpState(pompa, status), [pompa, status])
  const esp32State       = useMemo(() => getEsp32State(koneksi, lastUpdated, mqttStatus), [koneksi, lastUpdated, mqttStatus])

  // ── Individual sensor conditions ──────────────────────────
  const s1Cond = useMemo(() => getSensorCondition(suhu1, settings, 'suhu'), [suhu1, settings])
  const s2Cond = useMemo(() => getSensorCondition(suhu2, settings, 'suhu'), [suhu2, settings])
  const s3Cond = useMemo(() => getSensorCondition(suhu3, settings, 'suhu'), [suhu3, settings])
  const h1Cond = useMemo(() => getHumidityCondition(kelembapan1, settings), [kelembapan1, settings])
  const h2Cond = useMemo(() => getHumidityCondition(kelembapan2, settings), [kelembapan2, settings])
  const h3Cond = useMemo(() => getHumidityCondition(kelembapan3, settings), [kelembapan3, settings])

  // ── Active alerts derived from conditions ─────────────────
  const alerts = useMemo(() => {
    const a = []
    if (humidCondition === 'critical' || humidCondition === 'low')
      a.push({ type: 'error', msg: 'Kelembapan terlalu rendah!' })
    if (tempCondition === 'high' || tempCondition === 'critical-high')
      a.push({ type: 'error', msg: 'Suhu terlalu tinggi!' })
    if (tempCondition === 'low' || tempCondition === 'critical-low')
      a.push({ type: 'warning', msg: 'Suhu terlalu rendah!' })
    if (esp32State === 'offline')
      a.push({ type: 'error', msg: 'ESP32 offline!' })
    if (mqttStatus !== 'connected' && !isDemo)
      a.push({ type: 'warning', msg: 'MQTT tidak terhubung' })
    if (peringatan)
      a.push({ type: 'warning', msg: peringatan })
    return a
  }, [humidCondition, tempCondition, esp32State, mqttStatus, isDemo, peringatan])

  // ── Mushroom mood ─────────────────────────────────────────
  // dry      → kering/critical  → merah menangis
  // ideal    → ideal            → hijau senang
  // wet      → basah/high       → biru ceria
  // sleeping → no data/offline  → abu tidur zzz
  // watered  → pompa aktif      → disiram
  const mushroomMood = useMemo(() => {
    if (esp32State === 'offline' || (mqttStatus !== 'connected' && !isDemo)) return 'sleeping'
    if (humidCondition === 'no-data') return 'sleeping'
    if (pumpState === 'on') return 'watered'
    if (humidCondition === 'critical' || humidCondition === 'low') return 'dry'
    if (humidCondition === 'ideal') return 'ideal'
    if (humidCondition === 'high' || humidCondition === 'warning-high') return 'wet'
    return 'normal'
  }, [esp32State, mqttStatus, isDemo, pumpState, humidCondition])

  return {
    // Raw values
    suhu, kelembapan,
    suhu1, suhu2, suhu3,
    kelembapan1, kelembapan2, kelembapan3,
    targetSuhu, sensorAktif,
    koneksi, peringatan,
    pompa, modeStatus,
    durasiOn, jedaOff, durasiOnStatus, jedaOffStatus,
    statusRh, status,
    lastUpdated, isDemo, mqttStatus,
    sensorHistory, settings,
    // Derived
    tempCondition, humidCondition,
    pumpState, esp32State,
    s1Cond, s2Cond, s3Cond,
    h1Cond, h2Cond, h3Cond,
    alerts, mushroomMood,
  }
}
