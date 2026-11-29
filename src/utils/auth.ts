import { api, ApiError } from '../lib/api'
import type { User } from '../types/auth'

export type AuthResult = { ok: true; user: User } | { ok: false; error: string }

function failure(error: unknown): AuthResult {
  return {
    ok: false,
    error:
      error instanceof ApiError
        ? error.message
        : 'Something went wrong. Please try again.',
  }
}

export async function registerAccount(
  name: string,
  email: string,
  password: string,
): Promise<AuthResult> {
  try {
    const { user } = await api<{ user: User }>('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    })

    return { ok: true, user }
  } catch (error) {
    return failure(error)
  }
}

export async function loginAccount(email: string, password: string): Promise<AuthResult> {
  try {
    const { user } = await api<{ user: User }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    })

    return { ok: true, user }
  } catch (error) {
    return failure(error)
  }
}

export async function logoutAccount(): Promise<void> {
  try {
    await api('/auth/logout', { method: 'POST' })
  } catch {
    // The browser forgets the person either way.
  }
}

// Who is signed in right now? (The server knows from the cookie.)
export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const { user } = await api<{ user: User }>('/auth/me')
    return user
  } catch {
    return null
  }
}