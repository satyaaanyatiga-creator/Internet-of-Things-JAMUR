// ============================================================
// useSupabaseSync — Wire MQTT data → Supabase DB
// Mount sekali di App.jsx
// ============================================================
import { useEffect, useRef } from 'react'
import { useDashboardStore } from '../store/useDashboardStore.js'
import { insertSensorHistory, insertActivity, insertPumpEvent } from '../lib/dbService.js'

// Throttle insert sensor ke DB: max 1x per 5 menit
// (288 baris/hari — jauh lebih hemat quota Supabase)
const SENSOR_THROTTLE_MS = 5 * 60 * 1000  // 5 menit

// Tipe aktivitas yang layak disimpan ke DB (filter spam)
const IMPORTANT_ACTIVITY_TYPES = new Set(['pump', 'mode', 'device', 'warning', 'mqtt-error'])

export function useSupabaseSync() {
  const lastInsertRef  = useRef(0)
  const lastPompaPrev  = useRef(null)

  useEffect(() => {
    // Subscribe ke store changes
    const unsub = useDashboardStore.subscribe(
      state => ({
        suhu:        state.suhu,
        kelembapan:  state.kelembapan,
        suhu1:       state.suhu1,
        suhu2:       state.suhu2,
        suhu3:       state.suhu3,
        kelembapan1: state.kelembapan1,
        kelembapan2: state.kelembapan2,
        kelembapan3: state.kelembapan3,
        pompa:       state.pompa,
        modeStatus:  state.modeStatus,
        lastUpdated: state.lastUpdated,
        activityLog: state.activityLog,
        isDemo:      state.isDemo,
      }),
      async (curr, prev) => {
        const now = Date.now()

        // Jangan tulis data demo ke Supabase
        if (curr.isDemo) return

        // ── Sensor history: throttled insert (5 menit) ─────
        if (
          curr.suhu != null &&
          curr.lastUpdated !== prev.lastUpdated &&
          now - lastInsertRef.current > SENSOR_THROTTLE_MS
        ) {
          lastInsertRef.current = now
          await insertSensorHistory({
            suhu:        curr.suhu,
            kelembapan:  curr.kelembapan,
            suhu1:       curr.suhu1,
            suhu2:       curr.suhu2,
            suhu3:       curr.suhu3,
            kelembapan1: curr.kelembapan1,
            kelembapan2: curr.kelembapan2,
            kelembapan3: curr.kelembapan3,
          })
        }

        // ── Pump events: insert setiap perubahan status ────
        if (curr.pompa !== prev.pompa && curr.pompa != null) {
          if (lastPompaPrev.current !== curr.pompa) {
            lastPompaPrev.current = curr.pompa
            await insertPumpEvent(curr.pompa, curr.modeStatus ?? null)
          }
        }

        // ── Activity log: hanya sync aktivitas penting ke DB
        // (bukan mqtt connect/disconnect biasa yang spam)
        if (curr.activityLog.length > prev.activityLog.length) {
          const newest = curr.activityLog[0]
          if (newest && IMPORTANT_ACTIVITY_TYPES.has(newest.type)) {
            await insertActivity(newest.type, newest.message, newest.icon)
          }
        }
      }
    )

    return () => unsub()
  }, [])
}
