import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore.js'

/**
 * AuthGuard — hanya dipakai untuk route yang butuh login (halaman /login itu sendiri)
 * Semua halaman dashboard bisa diakses publik.
 * Kontrol admin/user ditangani langsung di dalam komponen (WateringControl, AutomaticSettings).
 */
export default function AuthGuard({ children, requireAdmin = false }) {
  const user    = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const loading = useAuthStore(s => s.loading)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#050810' }}>
        <div className="w-8 h-8 border-2 rounded-full animate-spin"
          style={{ borderColor: 'rgba(76,199,244,0.3)', borderTopColor: '#4cc7f4' }} />
      </div>
    )
  }

  // Kalau perlu admin dan belum login → redirect ke login
  if (requireAdmin && !user) return <Navigate to="/login" replace />

  // Kalau perlu admin tapi bukan admin → redirect ke home
  if (requireAdmin && profile?.role !== 'admin') return <Navigate to="/" replace />

  return children
}
