import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Wifi, WifiOff, Cpu, Bell, Clock, LogIn, LogOut, Shield } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useDashboardStore } from '../store/useDashboardStore.js'
import { useAuthStore } from '../store/useAuthStore.js'
import { getMqttStatusMeta, getEsp32State } from '../utils/sensorStatus.js'
import { formatDateOnly, formatTimeShort } from '../utils/formatData.js'
import NotificationPanel from './NotificationPanel.jsx'

export default function Header({ onMenuToggle, sidebarCollapsed }) {
  const mqttStatus    = useDashboardStore(s => s.mqttStatus)
  const koneksi       = useDashboardStore(s => s.koneksi)
  const lastUpdated   = useDashboardStore(s => s.lastUpdated)
  const isDemo        = useDashboardStore(s => s.isDemo)
  const notifications = useDashboardStore(s => s.notifications)
  const unread        = notifications.filter(n => !n.read).length

  const user    = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const signOut = useAuthStore(s => s.signOut)
  const isAdmin = useAuthStore(s => s.profile?.role === 'admin')

  const navigate = useNavigate()
  const [now, setNow]             = useState(Date.now())
  const [showNotif, setShowNotif] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const mqttMeta    = getMqttStatusMeta(mqttStatus)
  const esp32       = getEsp32State(koneksi, lastUpdated, mqttStatus)
  const esp32Online = esp32 === 'online'
  const isConnected = mqttStatus === 'connected'
  const ml          = sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]'

  return (
    <header className={`fixed top-0 right-0 left-0 ${ml} z-20 transition-all duration-300`}>
      <div className="glassmorphism px-4 py-3 flex items-center justify-between gap-4">

        {/* Left */}
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onMenuToggle}
            className="p-2 rounded-xl transition-colors text-slate-400 hover:text-slate-200"
            style={{ background: 'rgba(76,199,244,0.07)' }}>
            <Menu size={20} />
          </button>
          <div className="hidden sm:flex flex-col">
            <span className="font-poppins font-bold text-white text-base leading-tight">
              Smart Mushroom Garden
            </span>
            <span className="text-xs font-medium" style={{ color: '#4cc7f4', opacity: 0.7 }}>
              Kawe 04
            </span>
          </div>
        </div>

        {/* Right chips */}
        <div className="flex items-center gap-2 shrink-0">

          {/* Demo badge */}
          <AnimatePresence>
            {isDemo && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                className="demo-banner text-xs font-bold px-3 py-1 rounded-full text-yellow-300">
                DEMO
              </motion.span>
            )}
          </AnimatePresence>

          {/* Clock */}
          <div className="hidden md:flex items-center gap-1.5 rounded-xl px-3 py-1.5"
            style={{ background: 'rgba(76,199,244,0.07)', border: '1px solid rgba(76,199,244,0.12)' }}>
            <Clock size={12} style={{ color: '#4cc7f4' }} />
            <span className="text-xs font-bold tabular-nums text-slate-200">{formatTimeShort(now)}</span>
          </div>

          {/* MQTT */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-xl px-3 py-1.5"
            style={{ background: 'rgba(76,199,244,0.07)', border: '1px solid rgba(76,199,244,0.12)' }}>
            {isConnected
              ? <Wifi size={12} style={{ color: '#1fb65f' }} />
              : <WifiOff size={12} className="text-slate-500" />}
            <span className={`text-xs font-bold ${mqttMeta.color}`}>{mqttMeta.label}</span>
            {isConnected && <div className="w-1.5 h-1.5 rounded-full bg-green-400 connection-pulse" />}
          </div>

          {/* ESP32 */}
          <div className="hidden md:flex items-center gap-1.5 rounded-xl px-3 py-1.5"
            style={{ background: 'rgba(76,199,244,0.07)', border: '1px solid rgba(76,199,244,0.12)' }}>
            <Cpu size={12} style={{ color: esp32Online ? '#1fb65f' : '#475569' }} />
            <span className={`text-xs font-bold ${esp32Online ? 'text-humid' : 'text-slate-500'}`}>
              ESP32 {esp32Online ? 'Online' : 'Offline'}
            </span>
            <div className={`w-1.5 h-1.5 rounded-full ${esp32Online ? 'bg-humid connection-pulse' : 'bg-slate-600'}`} />
          </div>

          {/* ── Admin login/logout button ── */}
          {user ? (
            // Sudah login — tampil badge role + tombol logout
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 rounded-xl px-3 py-1.5"
                style={{
                  background: isAdmin ? 'rgba(31,182,95,0.1)' : 'rgba(76,199,244,0.07)',
                  border: `1px solid ${isAdmin ? 'rgba(31,182,95,0.3)' : 'rgba(76,199,244,0.12)'}`,
                }}>
                <Shield size={12} style={{ color: isAdmin ? '#1fb65f' : '#4cc7f4' }} />
                <span className="text-xs font-bold" style={{ color: isAdmin ? '#1fb65f' : '#4cc7f4' }}>
                  {isAdmin ? 'Admin' : 'User'}
                </span>
              </div>
              <button
                onClick={signOut}
                className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-red-400 transition-colors"
                style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)' }}
                title="Keluar"
              >
                <LogOut size={13} />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          ) : (
            // Belum login — tombol Login Admin
            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all active:scale-95"
              style={{
                background: 'rgba(31,182,95,0.1)',
                color: '#1fb65f',
                border: '1px solid rgba(31,182,95,0.25)',
              }}
            >
              <LogIn size={13} />
              <span>Login Admin</span>
            </button>
          )}

          {/* Bell */}
          <div className="relative">
            <button onClick={() => setShowNotif(v => !v)}
              className="relative p-2 rounded-xl transition-colors text-slate-400 hover:text-slate-200"
              style={{ background: 'rgba(76,199,244,0.07)' }}>
              <Bell size={18} />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white
                                 text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>
            <AnimatePresence>
              {showNotif && <NotificationPanel onClose={() => setShowNotif(false)} />}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
