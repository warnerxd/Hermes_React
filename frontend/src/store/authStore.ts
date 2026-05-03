import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthUser {
  id: number
  email: string
  nombre: string
  proveedor: string | null
  rol: 'usuario' | 'admin'
  token: string
}

interface AuthState {
  user: AuthUser | null
  setUser: (user: AuthUser) => void
  logout: () => void
  isAdmin: () => boolean
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,

      setUser: (user) => {
        localStorage.setItem('token', user.token)
        set({ user })
      },

      logout: () => {
        localStorage.removeItem('token')
        set({ user: null })
      },

      isAdmin: () => get().user?.rol === 'admin',

      isAuthenticated: () => get().user !== null,
    }),
    {
      name: 'hermes-auth',
      partialize: (state) => ({ user: state.user }),
    },
  ),
)
