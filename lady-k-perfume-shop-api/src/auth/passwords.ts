import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const KEY_LENGTH = 64

// Turns a password into "salt:hash". The salt is random text added first, so
// two people with the same password get different results. scrypt is slow on
// purpose, which makes guessing passwords expensive for an attacker.
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const key = (await scrypt(password, salt, KEY_LENGTH)) as Buffer
  return `${salt}:${key.toString('hex')}`
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false

  const expected = Buffer.from(hash, 'hex')
  const actual = (await scrypt(password, salt, expected.length)) as Buffer

  // A comparison that takes the same time however many characters match.
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

// Used when the email doesn't exist, so the server still does the same slow
// work. Otherwise, "no such email" would answer faster than "wrong password",
// and that difference would reveal which emails have accounts.
export const DUMMY_HASH = `${'00'.repeat(16)}:${'00'.repeat(KEY_LENGTH)}`