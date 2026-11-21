import type { User } from '../types/auth'

// DEMO ONLY. These accounts live in this browser's storage. A real site keeps
// accounts on a server, with the password handled by a trusted service.
const ACCOUNTS_KEY = 'ladyk-accounts'
const SESSION_KEY = 'ladyk-session'

type StoredAccount = User & { salt: string; passwordHash: string }

export type AuthResult = { ok: true; user: User } | { ok: false; error: string }

const unsupported: AuthResult = {
  ok: false,
  error:
    'Accounts are not available in this browser right now. Try a normal window or another browser.',
}

function isStoredAccount(value: unknown): value is StoredAccount {
  if (typeof value !== 'object' || value === null) return false
  const account = value as Record<string, unknown>

  return (
    typeof account.id === 'string' &&
    typeof account.name === 'string' &&
    typeof account.email === 'string' &&
    typeof account.salt === 'string' &&
    typeof account.passwordHash === 'string'
  )
}

function loadAccounts(): StoredAccount[] {
  try {
    const saved = localStorage.getItem(ACCOUNTS_KEY)
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter(isStoredAccount) : []
  } catch {
    return []
  }
}

function saveAccounts(accounts: StoredAccount[]): boolean {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
    return true
  } catch {
    return false
  }
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function createSalt(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return toHex(bytes)
}

// Turns a password into a long scrambled string that can't be reversed.
// The "salt" is random text added first, so two people with the same password
// get different results.
async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return toHex(new Uint8Array(digest))
}

function toUser(account: StoredAccount): User {
  return { id: account.id, name: account.name, email: account.email }
}

export async function registerAccount(
  name: string,
  email: string,
  password: string,
): Promise<AuthResult> {
  if (!window.crypto?.subtle) return unsupported

  const cleanEmail = email.trim().toLowerCase()
  const accounts = loadAccounts()

  if (accounts.some((account) => account.email === cleanEmail)) {
    return {
      ok: false,
      error: 'An account with this email already exists. Try signing in.',
    }
  }

  const salt = createSalt()
  const account: StoredAccount = {
    id: `u-${Date.now().toString(36)}-${createSalt().slice(0, 6)}`,
    name: name.trim(),
    email: cleanEmail,
    salt,
    passwordHash: await hashPassword(password, salt),
  }

  if (!saveAccounts([...accounts, account])) return unsupported

  return { ok: true, user: toUser(account) }
}

export async function loginAccount(
  email: string,
  password: string,
): Promise<AuthResult> {
  if (!window.crypto?.subtle) return unsupported

  const cleanEmail = email.trim().toLowerCase()
  const account = loadAccounts().find((item) => item.email === cleanEmail)

  // The same message for "no such email" and "wrong password", so the form
  // never reveals which emails have accounts.
  const wrong: AuthResult = { ok: false, error: 'Incorrect email or password.' }

  if (!account) return wrong

  const hash = await hashPassword(password, account.salt)
  return hash === account.passwordHash
    ? { ok: true, user: toUser(account) }
    : wrong
}

export function saveSession(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(SESSION_KEY, userId)
    } else {
      localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // Storage can be blocked. The visitor just won't stay signed in.
  }
}

// Who was signed in when the page opened?
export function getSessionUser(): User | null {
  try {
    const id = localStorage.getItem(SESSION_KEY)
    if (!id) return null

    const account = loadAccounts().find((item) => item.id === id)
    return account ? toUser(account) : null
  } catch {
    return null
  }
}