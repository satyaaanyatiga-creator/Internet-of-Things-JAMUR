import { motion } from 'framer-motion'
import { X, Bell, BellOff, AlertTriangle, Info, CheckCircle, AlertCircle } from 'lucide-react'
import { useDashboardStore } from '../store/useDashboardStore.js'
import { formatTimeAgo } from '../utils/formatData.js'

const TYPE_META = {
  error:   { icon: AlertCircle,   color: 'text-red-400',    bg: 'rgba(239,68,68,0.12)'   },
  warning: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'rgba(251,191,36,0.12)'  },
  success: { icon: CheckCircle,   color: 'text-humid',      bg: 'rgba(31,182,95,0.12)'   },
  info:    { icon: Info,          color: 'text-temp',       bg: 'rgba(76,199,244,0.12)'  },
}

export default function NotificationPanel({ onClose }) {
  const notifications = useDashboardStore(s => s.notifications)
  const markRead      = useDashboardStore(s => s.markNotificationsRead)
  const dismiss       = useDashboardStore(s => s.dismissNotification)

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="absolute right-0 top-full mt-2 w-80 rounded-3xl z-50 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg,#0d1526,#121d33)',
        border: '1px solid rgba(76,199,244,0.15)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
      }}
    >
      <div className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid rgba(76,199,244,0.08)' }}>
        <div className="flex items-center gap-2">
          <Bell size={15} style={{ color: '#4cc7f4' }} />
          <span className="font-bold text-white font-poppins text-sm">Notifications</span>
          {notifications.filter(n => !n.read).length > 0 && (
            <span className="badge badge-blue">{notifications.filter(n => !n.read).length}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={markRead}
            className="text-xs text-slate-500 hover:text-slate-200 font-medium px-2 py-1 rounded-lg transition-colors">
            Mark all read
          </button>
          <button onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-200 transition-colors">
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="max-h-72 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-600">
            <BellOff size={28} />
            <p className="mt-2 text-sm font-medium">No notifications</p>
          </div>
        ) : (
          notifications.slice(0, 30).map(n => {
            const meta = TYPE_META[n.type] ?? TYPE_META.info
            const Icon = meta.icon
            return (
              <div key={n.id}
                className={`flex items-start gap-3 px-4 py-3 transition-colors
                  ${!n.read ? 'bg-white/[0.03]' : ''}`}
                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
              >
                <div className="mt-0.5 p-1.5 rounded-xl shrink-0"
                  style={{ background: meta.bg }}>
                  <Icon size={13} className={meta.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 leading-snug">{n.message}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{formatTimeAgo(n.ts)}</p>
                </div>
                <button onClick={() => dismiss(n.id)}
                  className="mt-0.5 text-slate-600 hover:text-slate-400 transition-colors shrink-0">
                  <X size={12} />
                </button>
              </div>
            )
          })
        )}
      </div>
    </motion.div>
  )
}
