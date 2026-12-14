import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AnimatePresence, motion } from 'framer-motion'

import Sidebar     from './components/Sidebar.jsx'
import Header      from './components/Header.jsx'
import BottomNav   from './components/BottomNav.jsx'
import AuthGuard   from './components/AuthGuard.jsx'

import Login             from './pages/Login.jsx'
import Overview          from './pages/Overview.jsx'
import Monitoring        from './pages/Monitoring.jsx'
import WateringControl   from './pages/WateringControl.jsx'
import AutomaticSettings from './pages/AutomaticSettings.jsx'
import History           from './pages/History.jsx'
import Settings          from './pages/Settings.jsx'

import { useDashboardStore } from './store/useDashboardStore.js'
import { useAuthStore }      from './store/useAuthStore.js'
import mqttClient            from './mqtt/mqttClient.js'
import { mapTopicToField }   from './mqtt/mqttParser.js'
import { useSupabaseSync }   from './hooks/useSupabaseSync.js'

// ── MQTT → Store bridge ───────────────────────────────────────────────────────
function MqttBridge() {
  const setMqttStatus = useDashboardStore(s => s.setMqttStatus)
  const updateField   = useDashboardStore(s => s.updateField)
  const isDemo        = useDashboardStore(s => s.isDemo)

  // Wire MQTT → Supabase
  useSupabaseSync()

  useEffect(() => {
    const unsubStatus = mqttClient.onStatus((status, error) => setMqttStatus(status, error))
    const unsubRaw    = mqttClient.onRaw((topic, parsed) => {
      if (isDemo) return
      const mapped = mapTopicToField(topic, parsed)
      if (mapped?.value !== undefined) updateField(mapped.field, mapped.value)
    })
    mqttClient.connect()
    return () => { unsubStatus(); unsubRaw() }
  }, [])

  return null
}

// ── Layout (hanya tampil setelah login) ───────────────────────────────────────
function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed,   setCollapsed]   = useState(false)
  const location = useLocation()

  const user    = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const signOut = useAuthStore(s => s.signOut)

  const desktopML = collapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]'

  return (
    <div className="min-h-screen" style={{ background: '#050810' }}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(v => !v)}
        mobileOpen={sidebarOpen}
        onMobileClose={() => setSidebarOpen(false)}
        userRole={profile?.role ?? 'user'}
        userEmail={user?.email}
        onSignOut={signOut}
      />

      <div className={`${desktopML} transition-all duration-300 flex flex-col min-h-screen`}>
        <Header
          onMenuToggle={() => {
            if (window.innerWidth < 1024) setSidebarOpen(v => !v)
            else setCollapsed(v => !v)
          }}
          sidebarCollapsed={collapsed}
        />

        <main className="flex-1 pt-[64px] pb-20 lg:pb-8 px-3 sm:px-4 md:px-6 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="pt-4"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <BottomNav />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#0d1526',
            color: '#e2e8f0',
            fontFamily: 'Nunito, sans-serif',
            fontWeight: 600,
            fontSize: 13,
            borderRadius: '1rem',
            border: '1px solid rgba(76,199,244,0.2)',
          },
        }}
      />
    </div>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const initAuth = useAuthStore(s => s.init)
  const authLoading = useAuthStore(s => s.loading)

  // Init Supabase auth session on mount
  useEffect(() => { initAuth() }, [])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#050810' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 rounded-full animate-spin"
            style={{ borderColor: 'rgba(76,199,244,0.3)', borderTopColor: '#4cc7f4' }} />
          <p className="text-slate-500 text-sm font-medium">Memuat Smart Mushroom Garden…</p>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <MqttBridge />
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected routes — semua user bisa akses TANPA login */}
        <Route path="/" element={<Layout><Overview /></Layout>} />
        <Route path="/monitoring" element={<Layout><Monitoring /></Layout>} />
        <Route path="/history" element={<Layout><History /></Layout>} />

        {/* Watering & Auto — bisa dilihat siapa saja, kontrol hanya admin */}
        <Route path="/watering" element={<Layout><WateringControl /></Layout>} />
        <Route path="/auto" element={<Layout><AutomaticSettings /></Layout>} />
        <Route path="/settings" element={<Layout><Settings /></Layout>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
