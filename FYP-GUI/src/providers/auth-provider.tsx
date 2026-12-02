import * as authApi from "@/features/auth/auth.api"
import { useMockApi } from "@/lib/api/config"
import type { AuthUser, UserRole } from "@/types/api"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

const STORAGE_KEY = "acne_classification_auth_user_v1"
const TOKEN_KEY = "acne_jwt_token"

function isJwtValid(token: string | null): boolean {
  if (!token) return false
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return false
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const payload = JSON.parse(atob(base64)) as { exp?: unknown }
    if (typeof payload.exp === "number") {
      return payload.exp * 1000 > Date.now()
    }
    return true
  } catch {
    return false
  }
}

type AuthContextValue = {
  user: AuthUser | null
  hydrated: boolean
  login: (
    email: string,
    password: string,
    devRoleHint?: UserRole
  ) => Promise<AuthUser>
  register: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<AuthUser>
  updateUser: (patch: Partial<AuthUser>) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        if (!useMockApi() && !isJwtValid(localStorage.getItem(TOKEN_KEY))) {
          localStorage.removeItem(STORAGE_KEY)
          localStorage.removeItem(TOKEN_KEY)
        } else {
          setUser(JSON.parse(raw) as AuthUser)
        }
      }
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    const onAuthExpired = () => setUser(null)
    window.addEventListener("cura:auth-expired", onAuthExpired)
    return () => window.removeEventListener("cura:auth-expired", onAuthExpired)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_KEY)
  }, [user, hydrated])

  const login = useCallback(
    async (email: string, password: string, devRoleHint?: UserRole) => {
      const u = await authApi.login(email, password, devRoleHint)
      setUser(u)
      return u
    },
    []
  )

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      const u = await authApi.register(email, password, displayName)
      setUser(u)
      return u
    },
    []
  )

  const updateUser = useCallback((patch: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : null))
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, hydrated, login, register, updateUser, logout }),
    [user, hydrated, login, register, updateUser, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
