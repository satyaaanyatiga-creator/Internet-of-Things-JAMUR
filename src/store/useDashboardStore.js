import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// ── Demo simulation helpers ───────────────────────────────────────────────────
function rand(min, max, decimals = 1) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals))
}

function demoSensors() {
  const base   = rand(23, 29, 1)
  const baseRh = rand(78, 92, 1)
  return {
    suhu1:       parseFloat((base   + rand(-1,   1,   1)).toFixed(1)),
    suhu2:       parseFloat((base   + rand(-1.5, 1.5, 1)).toFixed(1)),
    suhu3:       parseFloat((base   + rand(-0.8, 0.8, 1)).toFixed(1)),
    kelembapan1: parseFloat((baseRh + rand(-3,   3,   1)).toFixed(1)),
    kelembapan2: parseFloat((baseRh + rand(-4,   4,   1)).toFixed(1)),
    kelembapan3: parseFloat((baseRh + rand(-2,   2,   1)).toFixed(1)),
  }
}

// ── Sensor state (live/realtime — NOT persisted, selalu fresh dari MQTT) ──────
const initialSensorState = {
  suhu: null, kelembapan: null,
  suhu1: null, suhu2: null, suhu3: null,
  kelembapan1: null, kelembapan2: null, kelembapan3: null,
  targetSuhu: null, sensorAktif: null,
  koneksi: null, peringatan: null,
  pompa: null, modeStatus: null,
  durasiOn: null, durasiOnStatus: null,
  jedaOff: null, jedaOffStatus: null,
  statusRh: null, status: null,
  lastUpdated: null,
}

// ── Default settings ──────────────────────────────────────────────────────────
const defaultSettings = {
  suhuMin: 20, suhuMax: 32,
  suhuWarningMin: 22, suhuWarningMax: 30,
  rhMin: 70, rhMax: 95,
  rhWarningMin: 75, rhWarningMax: 90,
  brokerUrl: 'wss://broker.hivemq.com:8884/mqtt',
  mqttUsername: '',
  mqttPassword: '',
  // Automatic settings — persisted
  durasiOn:   1,    // menit
  jedaOff:    1,    // menit
  targetSuhu: 30,   // °C (default firmware)
  lastMode:   'DEFAULT',
}

// ── Anti-spam cooldown (in-memory, reset on page reload) ─────────────────────
const MAX_HISTORY  = 500
const MAX_ACTIVITY = 500
const MAX_NOTIF    = 100

const ALERT_COOLDOWN_MS   = 2 * 60 * 60 * 1000  // 2 jam antar notif error
const RECOVER_COOLDOWN_MS = 5 * 60 * 1000        // 5 menit minimal sebelum kirim "kembali normal"

// Debounce appendHistory: tunggu semua field MQTT datang sebelum simpan satu snapshot
// ESP32 kirim ±8 topik per reading; 800ms cukup untuk semua topik masuk
const HISTORY_DEBOUNCE_MS = 800
let _historyDebounceTimer = null

const _cooldown = {}   // { key: lastSentMs }
const _active   = {}   // { key: boolean }

function shouldSendAlert(key, isNowBad) {
  const now      = Date.now()
  const lastSent = _cooldown[key] ?? 0
  const wasBad   = _active[key]  ?? false

  if (isNowBad) {
    _active[key] = true
    if (now - lastSent > ALERT_COOLDOWN_MS) {
      _cooldown[key] = now
      return 'alert'    // kirim peringatan
    }
    return 'skip'       // masih dalam cooldown
  } else {
    if (wasBad) {
      _active[key] = false
      if (now - lastSent > RECOVER_COOLDOWN_MS) {
        _cooldown[key] = now
        return 'recover'  // kirim 1x "kembali normal"
      }
    }
    return 'skip'         // kondisi normal, tidak perlu notif
  }
}

// ── Store ─────────────────────────────────────────────────────────────────────
export const useDashboardStore = create(
  persist(
    (set, get) => ({
      // Live sensor data — not persisted
      ...initialSensorState,

      // Runtime state — not persisted
      mqttStatus:   'disconnected',
      mqttError:    null,
      isDemo:       false,
      demoInterval: null,

      // ── Persisted state ──────────────────────────────────
      sensorHistory: [],   // array of { ts, suhu, kelembapan, suhu1..3, kH1..3 }
      activityLog:   [],   // array of { id, ts, type, message, icon }
      notifications: [],   // array of { id, ts, type, message, read }
      settings:      { ...defaultSettings },

      // ── Actions ──────────────────────────────────────────

      setMqttStatus(status, error = null) {
        const prev = get().mqttStatus
        set({ mqttStatus: status, mqttError: error })

        // Hanya log perubahan status yang signifikan — bukan setiap reconnect cycle
        // agar log tidak spam saat koneksi tidak stabil
        if (status === 'connected' && prev !== 'connected')
          get().addActivity('mqtt', 'MQTT Terhubung', 'wifi')
        else if (status === 'error')
          get().addActivity('mqtt-error', `MQTT Error: ${error ?? 'unknown'}`, 'alert-circle')
        // 'disconnected' dan 'connecting' tidak di-log — terlalu sering terjadi saat reconnect
      },

      updateField(field, value) {
        const prev = get()[field]
        set({ [field]: value, lastUpdated: Date.now() })

        const { addActivity, addNotification, settings } = get()

        // ── Pompa berubah (dari field pompa) ─────────────
        if (field === 'pompa' && value !== prev && value != null) {
          const on = typeof value === 'string'
            ? value.toUpperCase().includes('ON') : Boolean(value)
          addActivity('pump',
            on ? `💧 Pompa ON — penyiraman dimulai` : `⏸ Pompa OFF — penyiraman berhenti`,
            'droplets')
          const r = shouldSendAlert('pompa_on', on)
          if (r === 'alert')
            addNotification({ type: 'success', message: '💧 Pompa aktif — penyiraman dimulai' })
          else if (r === 'recover')
            addNotification({ type: 'info', message: '⏸ Pompa mati — penyiraman berhenti' })
        }

        // ── Status pompa berubah (dari field status) ──────
        if (field === 'status' && value !== prev && value != null) {
          const isWatering = typeof value === 'string' &&
            (value.toUpperCase().includes('WATERING') || value.toUpperCase().includes('ON'))
          const isIdle = typeof value === 'string' &&
            (value.toUpperCase().includes('IDLE') || value.toUpperCase().includes('OFF'))
          if (isWatering)
            addActivity('pump', `💧 Status: ${value} — penyiraman aktif`, 'droplets')
          else if (isIdle)
            addActivity('pump', `⏸ Status: ${value} — pompa idle`, 'droplets')
        }

        // ── Mode berubah ──────────────────────────────────
        if (field === 'modeStatus' && value !== prev)
          addActivity('mode', `Mode berubah ke ${value}`, 'settings')

        // ── Koneksi ESP32 ─────────────────────────────────
        if (field === 'koneksi') {
          const online = typeof value === 'string'
            ? value.toLowerCase().includes('online') || value.toLowerCase().includes('connect')
            : Boolean(value)
          const r = shouldSendAlert('esp32_offline', !online)
          if (r === 'alert') {
            addActivity('device', 'ESP32 terputus', 'cpu')
            addNotification({ type: 'warning', message: '⚠️ ESP32 offline atau terputus' })
          } else if (r === 'recover') {
            addActivity('device', 'ESP32 terhubung kembali', 'cpu')
            addNotification({ type: 'success', message: '✅ ESP32 kembali online' })
          }
        }

        // ── Peringatan dari firmware ──────────────────────
        if (field === 'peringatan') {
          const hasProblem = Boolean(value)
          const r = shouldSendAlert('peringatan', hasProblem)
          if (r === 'alert') {
            addActivity('warning', `Peringatan: ${value}`, 'alert-triangle')
            addNotification({ type: 'error', message: `⚠️ ${value}` })
          } else if (r === 'recover') {
            addActivity('warning', 'Peringatan teratasi', 'check-circle')
            addNotification({ type: 'success', message: '✅ Kondisi kembali normal' })
          }
        }

        // ── Kelembapan kritis ─────────────────────────────
        if (field === 'kelembapan' && value != null) {
          const isBad = value < (settings.rhMin ?? 70)
          const r = shouldSendAlert('rh_critical', isBad)
          if (r === 'alert')
            addNotification({ type: 'error', message: `⚠️ Kelembapan sangat rendah: ${value}%` })
          else if (r === 'recover')
            addNotification({ type: 'success', message: `✅ Kelembapan normal kembali: ${value}%` })
        }

        // ── Suhu kritis ───────────────────────────────────
        if (field === 'suhu' && value != null) {
          const isBad = value > (settings.suhuMax ?? 32) || value < (settings.suhuMin ?? 20)
          const r = shouldSendAlert('suhu_critical', isBad)
          if (r === 'alert')
            addNotification({ type: 'error', message: `⚠️ Suhu di luar batas: ${value}°C` })
          else if (r === 'recover')
            addNotification({ type: 'success', message: `✅ Suhu kembali normal: ${value}°C` })
        }

        // ── Append ke sensor history (debounced) ─────────────
        // Semua topik sensor dari satu reading tiba dalam ~300ms.
        // Debounce 800ms agar satu snapshot lengkap — bukan 8 snapshot parsial.
        if (['suhu','kelembapan','suhu1','suhu2','suhu3',
             'kelembapan1','kelembapan2','kelembapan3'].includes(field)) {
          if (_historyDebounceTimer) clearTimeout(_historyDebounceTimer)
          _historyDebounceTimer = setTimeout(() => {
            _historyDebounceTimer = null
            get().appendHistory()
          }, HISTORY_DEBOUNCE_MS)
        }
      },

      appendHistory() {
        const s = get()
        if (s.suhu == null && s.kelembapan == null) return
        const entry = {
          ts: Date.now(),
          suhu: s.suhu, kelembapan: s.kelembapan,
          suhu1: s.suhu1, suhu2: s.suhu2, suhu3: s.suhu3,
          kelembapan1: s.kelembapan1, kelembapan2: s.kelembapan2, kelembapan3: s.kelembapan3,
        }
        set(state => ({
          sensorHistory: [...state.sensorHistory.slice(-(MAX_HISTORY - 1)), entry]
        }))
      },

      addActivity(type, message, icon = 'info') {
        const entry = { id: Date.now() + Math.random(), ts: Date.now(), type, message, icon }
        set(state => ({
          activityLog: [entry, ...state.activityLog].slice(0, MAX_ACTIVITY)
        }))
      },

      addNotification(notif) {
        const entry = { id: Date.now() + Math.random(), ts: Date.now(), read: false, ...notif }
        set(state => ({
          notifications: [entry, ...state.notifications].slice(0, MAX_NOTIF)
        }))
      },

      markNotificationsRead() {
        set(state => ({
          notifications: state.notifications.map(n => ({ ...n, read: true }))
        }))
      },

      dismissNotification(id) {
        set(state => ({
          notifications: state.notifications.filter(n => n.id !== id)
        }))
      },

      updateSettings(patch) {
        set(state => ({ settings: { ...state.settings, ...patch } }))
      },

      clearHistory() {
        set({ sensorHistory: [], activityLog: [] })
      },

      // ── Demo mode ─────────────────────────────────────────

      startDemo() {
        const existing = get().demoInterval
        if (existing) clearInterval(existing)
        get()._tickDemo()
        const interval = setInterval(() => get()._tickDemo(), 2000)
        set({ isDemo: true, demoInterval: interval })
        get().addActivity('demo', 'Demo Mode aktif', 'play-circle')
      },

      stopDemo() {
        const interval = get().demoInterval
        if (interval) clearInterval(interval)
        set({ isDemo: false, demoInterval: null, ...initialSensorState })
        get().addActivity('demo', 'Demo Mode dinonaktifkan', 'stop-circle')
      },

      _tickDemo() {
        const sensors  = demoSensors()
        const avg      = (a, b, c) => parseFloat(((a + b + c) / 3).toFixed(1))
        const avgSuhu  = avg(sensors.suhu1, sensors.suhu2, sensors.suhu3)
        const avgRh    = avg(sensors.kelembapan1, sensors.kelembapan2, sensors.kelembapan3)
        const pumpOn   = avgRh < 80 ? Math.random() > 0.4 : Math.random() > 0.8

        set({
          ...sensors,
          suhu: avgSuhu, kelembapan: avgRh,
          targetSuhu: 26, sensorAktif: 3,
          koneksi: 'online',
          pompa: pumpOn ? 'ON' : 'OFF',
          modeStatus: 'AUTO',
          durasiOn: 30, jedaOff: 120,
          durasiOnStatus: pumpOn ? 'running' : 'idle',
          jedaOffStatus:  pumpOn ? 'idle' : 'counting',
          statusRh: avgRh < 75 ? 'LOW' : avgRh > 92 ? 'HIGH' : 'NORMAL',
          status:   pumpOn ? 'WATERING' : 'IDLE',
          peringatan: avgRh < 72 ? 'Kelembapan terlalu rendah' : null,
          lastUpdated: Date.now(),
        })
        get().appendHistory()
      },
    }),

    // ── Persist config ────────────────────────────────────────────────────────
    {
      name: 'mushroom-dashboard-v1',          // key di localStorage
      storage: createJSONStorage(() => localStorage),

      // Hanya persist data yang perlu disimpan —
      // sensor live & MQTT runtime state TIDAK disimpan (selalu fresh dari MQTT)
      partialize: (state) => ({
        sensorHistory: state.sensorHistory,
        activityLog:   state.activityLog,
        notifications: state.notifications,
        settings:      state.settings,
      }),
    }
  )
)
