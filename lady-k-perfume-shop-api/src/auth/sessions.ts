import { createHash, randomBytes } from 'node:crypto'
import { execute, one } from '../db/database'
import type { AuthUser } from './types'

export const SESSION_COOKIE = 'ladyk_session'
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

// Makes a new random token, saves only its hash, and returns the token
// (which goes to the browser in a cookie).
export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_MS)

  await execute(
    'INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
    [hashToken(token), userId, expiresAt],
  )

  return token
}

// Who does this token belong to? Undefined if it's unknown or expired.
export async function findSessionUser(token: string): Promise<AuthUser | undefined> {
  return one<AuthUser>(
    `SELECT users.id, users.name, users.email, users.role
     FROM sessions
     JOIN users ON users.id = sessions.user_id
     WHERE sessions.id = $1 AND sessions.expires_at > now()`,
    [hashToken(token)],
  )
}

export async function deleteSession(token: string): Promise<void> {
  await execute('DELETE FROM sessions WHERE id = $1', [hashToken(token)])
}

export async function deleteExpiredSessions(): Promise<void> {
  await execute('DELETE FROM sessions WHERE expires_at <= now()')
}