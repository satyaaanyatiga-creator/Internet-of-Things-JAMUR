// ============================================================
// MQTT Handler — payload VERIFIED dengan firmware ESP32
// ============================================================
import mqttClient from './mqttClient.js'
import { PUBLISH_TOPICS, PAYLOAD } from './mqttTopics.js'

const NO_RETAIN = { qos: 1, retain: false }

/** Pompa ON manual — mati sendiri setelah 10 menit */
export function publishPompaOn() {
  return mqttClient.publish(PUBLISH_TOPICS.POMPA, PAYLOAD.POMPA_ON, NO_RETAIN)
}

/** Pompa OFF */
export function publishPompaOff() {
  return mqttClient.publish(PUBLISH_TOPICS.POMPA, PAYLOAD.POMPA_OFF, NO_RETAIN)
}

/** Mode AUTO */
export function publishModeAuto() {
  return mqttClient.publish(PUBLISH_TOPICS.POMPA, PAYLOAD.MODE_AUTO, NO_RETAIN)
}

/** Mode TERJADWAL */
export function publishModeTerjadwal() {
  return mqttClient.publish(PUBLISH_TOPICS.POMPA, PAYLOAD.MODE_TERJADWAL, NO_RETAIN)
}

/** Mode DEFAULT */
export function publishModeDefault() {
  return mqttClient.publish(PUBLISH_TOPICS.POMPA, PAYLOAD.MODE_DEFAULT, NO_RETAIN)
}

/** Set durasi ON dalam MENIT (1–180) */
export function publishDurasiOn(menit) {
  const val = Math.round(Math.min(180, Math.max(1, menit)))
  return mqttClient.publish(PUBLISH_TOPICS.DURASI_ON, PAYLOAD.DURASI_ON(val), NO_RETAIN)
}

/** Set jeda OFF dalam MENIT (1–1440) */
export function publishJedaOff(menit) {
  const val = Math.round(Math.min(1440, Math.max(1, menit)))
  return mqttClient.publish(PUBLISH_TOPICS.JEDA_OFF, PAYLOAD.JEDA_OFF(val), NO_RETAIN)
}

/** Set target suhu dalam °C */
export function publishTargetSuhu(celsius) {
  return mqttClient.publish(PUBLISH_TOPICS.TARGET_SUHU, PAYLOAD.TARGET_SUHU(celsius), NO_RETAIN)
}

export function publishMode(mode) {
  const map = {
    'AUTO':      PAYLOAD.MODE_AUTO,
    'TERJADWAL': PAYLOAD.MODE_TERJADWAL,
    'DEFAULT':   PAYLOAD.MODE_DEFAULT,
    'ON':        PAYLOAD.POMPA_ON,
    'OFF':       PAYLOAD.POMPA_OFF,
    'MANUAL':    PAYLOAD.MODE_TERJADWAL,
  }
  const payload = map[mode?.toUpperCase()] ?? mode
  return mqttClient.publish(PUBLISH_TOPICS.POMPA, payload, NO_RETAIN)
}
