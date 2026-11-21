import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../types/auth'
import {
  getSessionUser,
  loginAccount,
  registerAccount,
  saveSession,
} from '../utils/auth'
import { AuthContext } from './authContext'
import type { AuthContextValue } from './authContext'

type AuthProviderProps = {
  children: ReactNode
}

function AuthProvider({ children }: AuthProviderProps) {
  // Passing the function (not calling it) means it runs once, at the start.
  const [user, setUser] = useState<User | null>(getSessionUser)

  const register = useCallback<AuthContextValue['register']>(
    async (name, email, password) => {
      const result = await registerAccount(name, email, password)

      if (result.ok) {
        saveSession(result.user.id)
        setUser(result.user)
      }

      return result
    },
    [],
  )

  const login = useCallback<AuthContextValue['login']>(
    async (email, password) => {
      const result = await loginAccount(email, password)

      if (result.ok) {
        saveSession(result.user.id)
        setUser(result.user)
      }

      return result
    },
    [],
  )

  const logout = useCallback(() => {
    saveSession(null)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, register, login, logout }),
    [user, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider