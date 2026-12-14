import { BASE_TOPIC } from './mqttConfig.js'

// ============================================================
// MQTT Topics — sesuai firmware ESP32
// ============================================================

export const TOPICS = {
  KONEKSI:          `${BASE_TOPIC}/koneksi`,
  PERINGATAN:       `${BASE_TOPIC}/peringatan`,
  POMPA:            `${BASE_TOPIC}/pompa`,
  MODE_STATUS:      `${BASE_TOPIC}/mode_status`,
  DURASI_ON:        `${BASE_TOPIC}/durasi_on`,
  DURASI_ON_STATUS: `${BASE_TOPIC}/durasi_on_status`,
  JEDA_OFF:         `${BASE_TOPIC}/jeda_off`,
  JEDA_OFF_STATUS:  `${BASE_TOPIC}/jeda_off_status`,
  STATUS_RH:        `${BASE_TOPIC}/status_rh`,
  STATUS:           `${BASE_TOPIC}/status`,
  SUHU:             `${BASE_TOPIC}/suhu`,
  KELEMBAPAN:       `${BASE_TOPIC}/kelembapan`,
  SENSOR_AKTIF:     `${BASE_TOPIC}/sensor_aktif`,
  SUHU1:            `${BASE_TOPIC}/suhu1`,
  SUHU2:            `${BASE_TOPIC}/suhu2`,
  SUHU3:            `${BASE_TOPIC}/suhu3`,
  KELEMBAPAN1:      `${BASE_TOPIC}/kelembapan1`,
  KELEMBAPAN2:      `${BASE_TOPIC}/kelembapan2`,
  KELEMBAPAN3:      `${BASE_TOPIC}/kelembapan3`,
  TARGET_SUHU:      `${BASE_TOPIC}/target_suhu`,
}

export const SUBSCRIBE_TOPICS = Object.values(TOPICS)

// ── Publish topics (hanya yang di-subscribe ESP32) ────────────
export const PUBLISH_TOPICS = {
  POMPA:       `${BASE_TOPIC}/pompa`,       // kontrol utama
  DURASI_ON:   `${BASE_TOPIC}/durasi_on`,   // satuan MENIT
  JEDA_OFF:    `${BASE_TOPIC}/jeda_off`,    // satuan MENIT
  TARGET_SUHU: `${BASE_TOPIC}/target_suhu`, // derajat celsius
}

// ── Payload sesuai firmware (VERIFIED) ───────────────────────
export const PAYLOAD = {
  // Kirim ke topic POMPA
  POMPA_ON:       'ON',        // nyala 10 menit lalu mati sendiri
  POMPA_OFF:      'OFF',       // mati
  MODE_AUTO:      'AUTO',      // otomatis: suhu>target & RH<90% → siram 2 menit, jeda 15 menit
  MODE_TERJADWAL: 'TERJADWAL', // pakai durasi_on & jeda_off (menit)
  MODE_DEFAULT:   'DEFAULT',   // kembali ke jadwal 04/11/16/21

  // Durasi & jeda — plain string angka (MENIT)
  DURASI_ON:   (menit) => String(Math.round(menit)),
  JEDA_OFF:    (menit) => String(Math.round(menit)),
  TARGET_SUHU: (celsius) => String(parseFloat(celsius).toFixed(1)),
}

// ── Penjelasan mode untuk UI ──────────────────────────────────
export const MODE_INFO = {
  DEFAULT: {
    label: 'Default',
    desc:  'Jadwal otomatis: 04.00, 11.00, 16.00, 21.00. Dilewati jika RH ≥ 90%.',
    color: '#a78bfa',
  },
  AUTO: {
    label: 'Auto',
    desc:  'Siram 2 menit jika suhu > target & RH < 90%, lalu jeda 15 menit.',
    color: '#1fb65f',
  },
  TERJADWAL: {
    label: 'Terjadwal',
    desc:  'Pompa nyala/mati bergantian sesuai Durasi ON dan Jeda OFF (menit).',
    color: '#4cc7f4',
  },
  ON: {
    label: 'Manual ON',
    desc:  'Pompa menyala, mati otomatis setelah 10 menit.',
    color: '#fbbf24',
  },
  OFF: {
    label: 'Manual OFF',
    desc:  'Pompa dimatikan secara manual.',
    color: '#f87171',
  },
}
