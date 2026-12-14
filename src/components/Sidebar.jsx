import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Activity, Droplets, Settings2,
  History, Settings, ChevronLeft, ChevronRight, X
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/',           icon: LayoutDashboard, label: 'Overview'            },
  { to: '/monitoring', icon: Activity,        label: 'Monitoring'          },
  { to: '/watering',   icon: Droplets,        label: 'Watering Control'    },
  { to: '/auto',       icon: Settings2,       label: 'Auto Settings'       },
  { to: '/history',    icon: History,         label: 'History & Analytics' },
  { to: '/settings',   icon: Settings,        label: 'Settings'            },
]

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose, userRole, userEmail, onSignOut }) {
  return (
    <>
      {/* ── Mobile overlay backdrop ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 bg-black/70 z-40 lg:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onMobileClose}
          />
        )}
      </AnimatePresence>

      {/* ── Mobile slide-in sidebar ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed left-0 top-0 h-screen w-64 z-50 flex flex-col lg:hidden"
            style={{
              background: 'linear-gradient(180deg,#080d1a 0%,#050810 100%)',
              borderRight: '1px solid rgba(76,199,244,0.12)',
            }}
          >
            <SidebarContent onClose={onMobileClose} mobile userRole={userRole} userEmail={userEmail} onSignOut={onSignOut} />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Desktop sidebar ── */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="fixed left-0 top-0 h-screen z-40 flex-col overflow-hidden shrink-0 hidden lg:flex"
        style={{
          background: 'linear-gradient(180deg,#080d1a 0%,#050810 100%)',
          borderRight: '1px solid rgba(76,199,244,0.1)',
        }}
      >
        <SidebarContent collapsed={collapsed} onToggle={onToggle} userRole={userRole} userEmail={userEmail} onSignOut={onSignOut} />
      </motion.aside>
    </>
  )
}

function SidebarContent({ collapsed, onToggle, onClose, mobile, userRole, userEmail, onSignOut }) {
  return (
    <>
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-5"
        style={{ borderBottom: '1px solid rgba(76,199,244,0.08)' }}
      >
        <div
          className="shrink-0 w-9 h-9 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg,#1fb65f,#4cc7f4)',
            boxShadow: '0 0 16px rgba(76,199,244,0.4)',
          }}
        >
          <span className="text-lg">🍄</span>
        </div>
        <AnimatePresence>
          {(mobile || !collapsed) && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="flex-1 overflow-hidden"
            >
              <p className="text-white font-bold font-poppins text-sm leading-tight">
                Smart Mushroom Garden
              </p>
              <p className="text-xs font-medium" style={{ color: '#4cc7f4' }}>
                Kawe 04
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Mobile close button */}
        {mobile && (
          <button
            onClick={onClose}
            className="ml-auto p-1.5 rounded-xl text-slate-500 hover:text-slate-200 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={mobile ? onClose : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-2xl transition-all duration-200 relative
               ${isActive ? 'text-white' : 'text-slate-500 hover:text-slate-200'}`
            }
            style={({ isActive }) => isActive ? {
              background: 'linear-gradient(135deg,rgba(76,199,244,0.15),rgba(31,182,95,0.1))',
              border: '1px solid rgba(76,199,244,0.2)',
              boxShadow: '0 0 20px rgba(76,199,244,0.08)',
            } : {}}
          >
            {({ isActive }) => (
              <>
                <div
                  className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                  style={isActive ? { color: '#4cc7f4' } : {}}
                >
                  <Icon size={18} />
                </div>
                <AnimatePresence>
                  {(mobile || !collapsed) && (
                    <motion.span
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.15 }}
                      className="text-sm font-semibold whitespace-nowrap overflow-hidden"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {isActive && (
                  <div
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
                    style={{ background: '#4cc7f4', boxShadow: '0 0 8px #4cc7f4' }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle — desktop only */}
      {!mobile && (
        <div className="p-3" style={{ borderTop: '1px solid rgba(76,199,244,0.08)' }}>
          <button
            onClick={onToggle}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl
                       text-slate-500 hover:text-slate-200 transition-all duration-200"
            style={{ background: 'rgba(76,199,244,0.05)' }}
          >
            {collapsed
              ? <ChevronRight size={18} />
              : <><ChevronLeft size={18} /><span className="text-xs font-semibold">Collapse</span></>
            }
          </button>
        </div>
      )}

      {/* User info + logout */}
      <div className="p-3" style={{ borderTop: '1px solid rgba(76,199,244,0.08)' }}>
        <AnimatePresence>
          {(mobile || !collapsed) && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 mb-2 px-1"
            >
              <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold text-white"
                style={{ background: userRole === 'admin' ? 'linear-gradient(135deg,#1fb65f,#0e7a3a)' : 'rgba(76,199,244,0.2)' }}>
                {userRole === 'admin' ? '👑' : '👤'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate">{userEmail ?? 'User'}</p>
                <p className="text-[10px] font-semibold capitalize"
                  style={{ color: userRole === 'admin' ? '#1fb65f' : '#4cc7f4' }}>
                  {userRole ?? 'user'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl
                     text-slate-500 hover:text-red-400 transition-all duration-200 text-xs font-semibold"
          style={{ background: 'rgba(239,68,68,0.05)' }}
        >
          <span>⎋</span>
          <AnimatePresence>
            {(mobile || !collapsed) && (
              <motion.span initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                Keluar
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </>
  )
}
