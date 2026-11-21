import { createContext } from 'react'
import type { User } from '../types/auth'
import type { AuthResult } from '../utils/auth'

export type AuthContextValue = {
  user: User | null // null means nobody is signed in
  register: (name: string, email: string, password: string) => Promise<AuthResult>
  login: (email: string, password: string) => Promise<AuthResult>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)