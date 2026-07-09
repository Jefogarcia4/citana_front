import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '@/api/auth'
import type { LoginPayload, RegisterBusinessPayload, RegisterPayload } from '@/api/auth'
import { tokenStorage } from '@/lib/api'
import type { User } from '@/types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  isStaff: boolean
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  registerBusiness: (payload: RegisterBusinessPayload) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Al cargar, si hay token intentamos recuperar el usuario.
  useEffect(() => {
    const token = tokenStorage.get()
    if (!token) {
      setLoading(false)
      return
    }
    authApi
      .me()
      .then(setUser)
      .catch(() => {
        tokenStorage.clear()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(payload: LoginPayload) {
    const res = await authApi.login(payload)
    tokenStorage.set(res.token)
    setUser(res.user)
    return res.user
  }

  async function register(payload: RegisterPayload) {
    const res = await authApi.register(payload)
    tokenStorage.set(res.token)
    setUser(res.user)
    return res.user
  }

  async function registerBusiness(payload: RegisterBusinessPayload) {
    const res = await authApi.registerBusiness(payload)
    tokenStorage.set(res.token)
    setUser(res.user)
    return res.user
  }

  function logout() {
    tokenStorage.clear()
    setUser(null)
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'Admin',
      isStaff: user?.role === 'Admin' || user?.role === 'Staff',
      login,
      register,
      registerBusiness,
      logout,
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
