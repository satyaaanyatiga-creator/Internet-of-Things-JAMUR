import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, LogIn, AlertCircle, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore.js'
import MushroomAnimation from '../components/MushroomAnimation.jsx'

export default function Login() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const signIn   = useAuthStore(s => s.signIn)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      navigate('/')
    } catch (err) {
      setError(err.message ?? 'Email atau password salah')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8"
      style={{ background: '#050810' }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm"
      >
        {/* Back button */}
        <button onClick={() => navigate('/')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-200 text-sm font-medium mb-6 transition-colors">
          <ArrowLeft size={15} />
          Kembali ke Dashboard
        </button>

        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <MushroomAnimation mood="normal" size={80} showLabel={false} />
          <h1 className="text-2xl font-bold font-poppins text-white mt-3">Admin Login</h1>
          <p className="text-sm font-medium mt-0.5" style={{ color: '#4cc7f4' }}>
            Smart Mushroom Garden — Kawe 04
          </p>
        </div>

        {/* Card */}
        <div className="card space-y-5">

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-text mb-1.5 block">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="email@example.com" required className="input-field" />
            </div>
            <div>
              <label className="label-text mb-1.5 block">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter" required minLength={6}
                  className="input-field pr-10" />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity:0,height:0 }} animate={{ opacity:1,height:'auto' }} exit={{ opacity:0,height:0 }}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                  style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)' }}>
                  <AlertCircle size={14} className="text-red-400 shrink-0" />
                  <p className="text-xs text-red-400 font-medium">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-all active:scale-95 disabled:opacity-50"
              style={{ background:'linear-gradient(135deg,#4cc7f4,#1a7fab)', color:'#fff', boxShadow:'0 0 20px rgba(76,199,244,0.3)' }}>
              {loading
                ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                : <><LogIn size={15} /> Masuk sebagai Admin</>
              }
            </button>
          </form>

          <div className="rounded-xl px-3 py-2.5"
            style={{ background:'rgba(76,199,244,0.07)', border:'1px solid rgba(76,199,244,0.12)' }}>
            <p className="text-[11px] text-slate-500 leading-relaxed text-center">
              Login hanya untuk <span className="text-slate-300 font-semibold">Admin</span> yang ingin mengontrol sistem.
              Dashboard dapat diakses tanpa login.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
