import { useContext } from 'react'
import { AuthContext } from '../context/authContext'

// Any component can call useAuth() to see who is signed in, or to sign in or out.
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }

  return context
}