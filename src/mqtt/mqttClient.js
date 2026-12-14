// ============================================================
// MQTT Client Singleton
3// MQTT.js dimuat via CDN <script> di index.html
// window.mqtt tersedia setelah halaman load
// ============================================================
import { MQTT_CONFIG } from './mqttConfig.js'
import { SUBSCRIBE_TOPICS } from './mqttTopics.js'
import { parsePayload, mapTopicToField } from './mqttParser.js'

// Lazy getter — aman dipanggil kapan saja setelah DOMContentLoaded
function getMqtt() {
  if (typeof window !== 'undefined' && window.mqtt) return window.mqtt
  console.error('[MQTT] window.mqtt belum tersedia — pastikan CDN script sudah dimuat')
  return null
}

class MqttClient {
  constructor() {
    this.client       = null
    this.listeners    = new Map()
    this.rawListeners = []
    this.statusListeners = []
    this.status    = 'disconnected'
    this.lastError = null
    this.config    = { ...MQTT_CONFIG }
  }

  connect(overrideConfig = {}) {
    if (this.client) this.disconnect()

    const mqttLib = getMqtt()
    if (!mqttLib) {
      this._setStatus('error', 'MQTT library not loaded')
      return
    }

    this.config = { ...MQTT_CONFIG, ...overrideConfig }
    this._setStatus('connecting')

    const opts = {
      ...this.config.options,
      clientId: this.config.clientId,
    }
    if (this.config.username) opts.username = this.config.username
    if (this.config.password) opts.password = this.config.password

    try {
      this.client = mqttLib.connect(this.config.brokerUrl, opts)
    } catch (err) {
      this._setStatus('error', err.message)
      return
    }

    this.client.on('connect', () => {
      this._setStatus('connected')
      this.lastError = null

      // Hapus retained message di topic pompa — sama seperti yang dilakukan firmware
      // Ini mencegah perintah lama dikirim ulang ke ESP32 saat reconnect
      this.client.publish('tanaman/demo_4827/pompa', '', { retain: true, qos: 1 })

      this.client.subscribe(SUBSCRIBE_TOPICS, { qos: 0 }, (err) => {
        if (err) console.error('[MQTT] Subscribe error:', err)
      })
    })

    this.client.on('message', (topic, payload) => {
      this._handleMessage(topic, payload)
    })

    this.client.on('error', (err) => {
      this._setStatus('error', err.message)
    })

    this.client.on('close', () => {
      if (this.status !== 'disconnected') this._setStatus('disconnected')
    })

    this.client.on('reconnect', () => {
      this._setStatus('connecting')
    })

    this.client.on('offline', () => {
      this._setStatus('disconnected')
    })
  }

  disconnect() {
    if (this.client) {
      this.client.end(true)
      this.client = null
    }
    this._setStatus('disconnected')
  }

  reconnect() {
    this.connect(this.config)
  }

  publish(topic, payload, options = { qos: 1, retain: false }) {
    if (!this.client || this.status !== 'connected') {
      console.warn('[MQTT] Cannot publish — not connected')
      return false
    }
    const str = typeof payload === 'object' ? JSON.stringify(payload) : String(payload)
    this.client.publish(topic, str, options)
    return true
  }

  on(field, callback) {
    if (!this.listeners.has(field)) this.listeners.set(field, new Set())
    this.listeners.get(field).add(callback)
    return () => this.listeners.get(field)?.delete(callback)
  }

  onRaw(callback) {
    this.rawListeners.push(callback)
    return () => { this.rawListeners = this.rawListeners.filter(l => l !== callback) }
  }

  onStatus(callback) {
    this.statusListeners.push(callback)
    callback(this.status)
    return () => { this.statusListeners = this.statusListeners.filter(l => l !== callback) }
  }

  _handleMessage(topic, payloadBuffer) {
    try {
      const parsed = parsePayload(topic, payloadBuffer)
      const mapped = mapTopicToField(topic, parsed)
      this.rawListeners.forEach(cb => cb(topic, parsed))
      if (mapped) {
        this.listeners.get(mapped.field)?.forEach(cb => cb(mapped.value, topic))
      }
    } catch (err) {
      console.error('[MQTT] Message handling error:', err)
    }
  }

  _setStatus(status, error = null) {
    this.status    = status
    this.lastError = error
    this.statusListeners.forEach(cb => cb(status, error))
  }

  getConfig()          { return { ...this.config } }
  updateConfig(patch)  { this.config = { ...this.config, ...patch } }
}

const mqttClient = new MqttClient()
export default mqttClient
