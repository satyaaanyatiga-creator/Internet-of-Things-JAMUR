import { create } from 'zustand'
import { supabase } from '../lib/supabase.js'

// Email yang diizinkan jadi admin
// Fallback kalau DB fetch gagal
const ADMIN_EMAILS = ['kawe04@gmail.com', 'kawe04@mushroom.com']

export const useAuthStore = create((set, get) => ({
  user:    null,
  profile: null,
  loading: true,

  async fetchProfile(user) {
    if (!user) return null

    try {
      // Coba fetch dari DB
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, email, role')
        .eq('id', user.id)
        .maybeSingle()

      console.log('[Auth] fetchProfile result:', data, error)

      if (data && data.role) {
        set({ profile: data })
        return data
      }

      // DB tidak return role — cek by email sebagai fallback
      const isAdminEmail = ADMIN_EMAILS.includes(user.email?.toLowerCase())
      const fallback = {
        id:    user.id,
        email: user.email,
        role:  isAdminEmail ? 'admin' : 'user',
      }
      console.log('[Auth] using fallback profile:', fallback)
      set({ profile: fallback })

      // Update DB juga
      await supabase
        .from('user_profiles')
        .upsert({ id: user.id, email: user.email, role: fallback.role })

      return fallback
    } catch (err) {
      console.error('[Auth] fetchProfile error:', err)
      // Hardcode fallback
      const isAdminEmail = ADMIN_EMAILS.includes(user.email?.toLowerCase())
      const fallback = { id: user.id, email: user.email, role: isAdminEmail ? 'admin' : 'user' }
      set({ profile: fallback })
      return fallback
    }
  },

  async init() {
    set({ loading: true })
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        set({ user: session.user })
        await get().fetchProfile(session.user)
      }
    } catch (err) {
      console.error('[Auth] init error:', err)
    }
    set({ loading: false })

    supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('[Auth] state change:', event, session?.user?.email)
      if (session?.user) {
        set({ user: session.user })
        await get().fetchProfile(session.user)
      } else {
        set({ user: null, profile: null })
      }
    })
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    set({ user: data.user })
    await get().fetchProfile(data.user)
    console.log('[Auth] signIn done, profile:', get().profile)
    return data
  },

  async signOut() {
    await supabase.auth.signOut()
    set({ user: null, profile: null })
  },

  isAdmin() {
    return get().profile?.role === 'admin'
  },

  isLoggedIn() {
    return Boolean(get().user)
  },
}))
