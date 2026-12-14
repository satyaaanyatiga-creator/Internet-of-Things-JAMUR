// ============================================================
// MQTT Configuration
// Modify these values to match your broker setup.
// DO NOT put ESP32 WiFi credentials here.
// ============================================================

export const MQTT_CONFIG = {
  // HiveMQ public broker via WebSocket
  // ws://  → untuk localhost / HTTP
  // wss:// → untuk production / HTTPS (Vercel, Netlify, dll)
  brokerUrl: 'wss://broker.hivemq.com:8884/mqtt',

  // Client ID — unique per session to avoid conflicts
  clientId: `mushroom-dashboard-${Math.random().toString(16).slice(2, 10)}`,

  // Authentication — HiveMQ public broker does not require credentials
  // Fill in if using a private broker
  username: '',
  password: '',

  // MQTT connection options
  options: {
    keepalive: 60,
    clean: true,
    reconnectPeriod: 3000,   // ms between reconnect attempts
    connectTimeout: 10000,   // ms to wait for initial connect
    protocolVersion: 4,      // MQTT 3.1.1
    rejectUnauthorized: false,
  },
}

// Base topic prefix
export const BASE_TOPIC = 'tanaman/demo_4827'

// Demo mode simulation interval (ms)
export const DEMO_INTERVAL_MS = 2000
