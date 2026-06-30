import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { LoginResponse, User, UserRole } from '@/types'
import {
  clearTokens,
  getStoredUser,
  isAuthenticated,
  setStoredUser,
  setTokens,
} from '@/lib/api-client'
import { authApi } from '@/lib/api'
import { DEMO_ADMIN, DEMO_USER } from '@/lib/mock-data'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isLoggedIn: boolean
  login: (email: string, password: string, role?: UserRole) => Promise<void>
  loginWithOtp: (phone: string, otp: string) => Promise<void>
  register: (data: {
    email: string
    password: string
    full_name: string
    phone?: string
  }) => Promise<void>
  logout: () => Promise<void>
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      if (!isAuthenticated()) {
        setIsLoading(false)
        return
      }

      const stored = getStoredUser<User>()
      if (stored) {
        setUser(stored)
        setIsLoading(false)
        return
      }

      if (USE_MOCK) {
        setUser(DEMO_USER)
        setIsLoading(false)
        return
      }

      try {
        const me = await authApi.me()
        setUser(me)
        setStoredUser(me)
      } catch {
        clearTokens()
      } finally {
        setIsLoading(false)
      }
    }

    void init()
  }, [])

  const handleAuthSuccess = useCallback((response: LoginResponse) => {
    setTokens(response.access_token, response.refresh_token)
    setStoredUser(response.user)
    setUser(response.user)
  }, [])

  const login = useCallback(
    async (email: string, password: string, role: UserRole = 'farmer') => {
      if (USE_MOCK) {
        await new Promise((r) => setTimeout(r, 800))
        const mockUser = role === 'admin' ? DEMO_ADMIN : DEMO_USER
        if (email && password.length >= 4) {
          handleAuthSuccess({
            access_token: 'mock-access-token',
            refresh_token: 'mock-refresh-token',
            token_type: 'bearer',
            user: { ...mockUser, email },
          })
          return
        }
        throw new Error('Invalid credentials')
      }

      const response =
        role === 'admin'
          ? await authApi.adminLogin({ email, password })
          : await authApi.login({ email, password })
      handleAuthSuccess(response)
    },
    [handleAuthSuccess],
  )

  const loginWithOtp = useCallback(
    async (phone: string, otp: string) => {
      if (USE_MOCK) {
        await new Promise((r) => setTimeout(r, 800))
        if (otp === '123456') {
          handleAuthSuccess({
            access_token: 'mock-access-token',
            refresh_token: 'mock-refresh-token',
            token_type: 'bearer',
            user: { ...DEMO_USER, phone },
          })
          return
        }
        throw new Error('Invalid OTP')
      }
      const response = await authApi.verifyOtp({ phone, otp })
      handleAuthSuccess(response)
    },
    [handleAuthSuccess],
  )

  const register = useCallback(
    async (data: {
      email: string
      password: string
      full_name: string
      phone?: string
    }) => {
      if (USE_MOCK) {
        await new Promise((r) => setTimeout(r, 800))
        handleAuthSuccess({
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          token_type: 'bearer',
          user: {
            ...DEMO_USER,
            email: data.email,
            full_name: data.full_name,
            phone: data.phone ?? null,
          },
        })
        return
      }
      const response = await authApi.register(data)
      handleAuthSuccess(response)
    },
    [handleAuthSuccess],
  )

  const logout = useCallback(async () => {
    try {
      if (!USE_MOCK) await authApi.logout()
    } catch {
      // proceed with local logout
    }
    clearTokens()
    setUser(null)
  }, [])

  const updateUser = useCallback((updated: User) => {
    setUser(updated)
    setStoredUser(updated)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isLoggedIn: Boolean(user),
      login,
      loginWithOtp,
      register,
      logout,
      updateUser,
    }),
    [user, isLoading, login, loginWithOtp, register, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
