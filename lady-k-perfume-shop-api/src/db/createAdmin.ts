import '../config' // loads the .env file
import { z } from 'zod'
import { hashPassword } from '../auth/passwords'
import { createUser, findUserByEmail } from '../auth/users'
import { execute, initDatabase, pool } from './database'

const settings = z.object({
  ADMIN_NAME: z.string().trim().min(2),
  ADMIN_EMAIL: z.string().trim().toLowerCase().email(),
  ADMIN_PASSWORD: z.string().min(8),
})

const parsed = settings.safeParse(process.env)

if (!parsed.success) {
  console.error(
    'Please set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (8 or more characters) in the .env file first.',
  )
  process.exit(1)
}

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = parsed.data

await initDatabase()

const existing = await findUserByEmail(ADMIN_EMAIL)
const passwordHash = await hashPassword(ADMIN_PASSWORD)

if (existing) {
  // The password and role always follow the .env file.
  await execute(
    "UPDATE users SET role = 'admin', password_hash = $2 WHERE id = $1",
    [existing.id, passwordHash],
  )
  console.log(`${ADMIN_EMAIL} is an admin, and the password was set from .env.`)
} else {
  await createUser({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    passwordHash,
    role: 'admin',
  })
  console.log(`Admin account created for ${ADMIN_EMAIL}.`)
}

// Close the connections, otherwise this script never ends.
await pool.end()