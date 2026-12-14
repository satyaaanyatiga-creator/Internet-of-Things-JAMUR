import { useEffect, useCallback } from 'react'
import mqttClient from '../mqtt/mqttClient.js'
import { useDashboardStore } from '../store/useDashboardStore.js'
import { mapTopicToField } from '../mqtt/mqttParser.js'

/**
 * useMqtt — wires the MQTT singleton to the Zustand store.
 * Returns connection controls and publish helper.
 */
export function useMqtt() {
  const setMqttStatus = useDashboardStore(s => s.setMqttStatus)
  const updateField   = useDashboardStore(s => s.updateField)
  const isDemo        = useDashboardStore(s => s.isDemo)
  const mqttStatus    = useDashboardStore(s => s.mqttStatus)

  useEffect(() => {
    const unsubStatus = mqttClient.onStatus((status, error) => {
      setMqttStatus(status, error)
    })

    const unsubRaw = mqttClient.onRaw((topic, parsed) => {
      if (isDemo) return
      const mapped = mapTopicToField(topic, parsed)
      if (mapped && mapped.value !== undefined) {
        updateField(mapped.field, mapped.value)
      }
    })

    return () => {
      unsubStatus()
      unsubRaw()
    }
  }, [isDemo])

  const connect    = useCallback((cfg = {}) => mqttClient.connect(cfg), [])
  const disconnect = useCallback(() => mqttClient.disconnect(), [])
  const reconnect  = useCallback(() => mqttClient.reconnect(), [])
  const publish    = useCallback((topic, payload) => mqttClient.publish(topic, payload), [])

  return { status: mqttStatus, connect, disconnect, reconnect, publish, client: mqttClient }
}
