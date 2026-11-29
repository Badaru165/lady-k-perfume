import { randomUUID } from 'node:crypto'
import { execute, one } from '../db/database'
import type { AuthUser, Role } from './types'

export type UserRow = {
  id: string
  name: string
  email: string
  password_hash: string
  role: Role
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  return one<UserRow>(
    'SELECT id, name, email, password_hash, role FROM users WHERE email = $1',
    [email],
  )
}

type NewUser = {
  name: string
  email: string
  passwordHash: string
  role: Role
}

export async function createUser(input: NewUser): Promise<AuthUser> {
  const id = randomUUID()

  await execute(
    'INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)',
    [id, input.name, input.email, input.passwordHash, input.role],
  )

  return { id, name: input.name, email: input.email, role: input.role }
}