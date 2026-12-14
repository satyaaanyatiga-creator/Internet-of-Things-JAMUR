import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Activity, Droplets, Settings2, History } from 'lucide-react'

const NAV = [
  { to: '/',           icon: LayoutDashboard, label: 'Home'     },
  { to: '/monitoring', icon: Activity,        label: 'Monitor'  },
  { to: '/watering',   icon: Droplets,        label: 'Watering' },
  { to: '/auto',       icon: Settings2,       label: 'Auto'     },
  { to: '/history',    icon: History,         label: 'History'  },
]

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden flex items-center justify-around px-2 py-2"
      style={{
        background: 'rgba(8,13,26,0.97)',
        borderTop: '1px solid rgba(76,199,244,0.12)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
    >
      {NAV.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all"
        >
          {({ isActive }) => (
            <>
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                style={isActive ? {
                  background: 'rgba(76,199,244,0.15)',
                  boxShadow: '0 0 12px rgba(76,199,244,0.3)',
                } : {}}
              >
                <Icon
                  size={18}
                  style={{ color: isActive ? '#4cc7f4' : '#475569' }}
                />
              </div>
              <span
                className="text-[9px] font-bold"
                style={{ color: isActive ? '#4cc7f4' : '#475569' }}
              >
                {label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
