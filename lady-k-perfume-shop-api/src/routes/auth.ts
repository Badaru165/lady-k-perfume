import { Router } from 'express'
import type { Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import { DUMMY_HASH, hashPassword, verifyPassword } from '../auth/passwords'
import { loginSchema, registerSchema } from '../auth/schemas'
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
  createSession,
  deleteSession,
} from '../auth/sessions'
import { createUser, findUserByEmail } from '../auth/users'
import { config } from '../config'
import { asyncHandler } from '../utils/asyncHandler'
import { validationError } from '../utils/validation'

export const authRouter = Router()

// At most 20 register/login attempts per person every 15 minutes.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in a few minutes.' },
})

// Signs the person in by giving the browser a cookie.
async function startSession(res: Response, userId: string) {
  const token = await createSession(userId)

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true, // JavaScript on the page cannot read it
    sameSite: 'none', // not sent along with requests started by other websites
    secure: config.isProduction, // https only, once the site is live
    maxAge: SESSION_MAX_AGE_MS,
    path: '/',
  })
}

// POST /api/auth/register
authRouter.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const parsed = registerSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    const { name, email, password } = parsed.data

    const alreadyUsed = {
      error: 'An account with this email already exists. Try signing in.',
      fields: { email: 'An account with this email already exists.' },
    }

    if (await findUserByEmail(email)) {
      res.status(409).json(alreadyUsed)
      return
    }

    const passwordHash = await hashPassword(password)

    try {
      // The role is ALWAYS "customer" here. It is never read from the request,
      // so nobody can register themselves as an admin.
      const user = await createUser({ name, email, passwordHash, role: 'customer' })

      await startSession(res, user.id)
      res.status(201).json({ user })
    } catch (error) {
      // 23505 = PostgreSQL's "unique violation": two people registering the
      // same email at the same moment.
      if ((error as { code?: string }).code === '23505') {
        res.status(409).json(alreadyUsed)
        return
      }

      throw error
    }
  }),
)

// POST /api/auth/login
authRouter.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    const { email, password } = parsed.data
    const account = await findUserByEmail(email)

    // Always do the slow password check, even when the email doesn't exist.
    const passwordIsRight = await verifyPassword(
      password,
      account?.password_hash ?? DUMMY_HASH,
    )

    // The same answer for "no such email" and "wrong password".
    if (!account || !passwordIsRight) {
      res.status(401).json({ error: 'Incorrect email or password.' })
      return
    }

    await startSession(res, account.id)
    res.json({
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
      },
    })
  }),
)

// POST /api/auth/logout
authRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const token: unknown = req.cookies?.[SESSION_COOKIE]

    // Delete the session on the server too, so the old cookie is useless.
    if (typeof token === 'string' && token) await deleteSession(token)

    res.clearCookie(SESSION_COOKIE, { path: '/' })
    res.status(204).end()
  }),
)

// GET /api/auth/me
authRouter.get('/me', (req, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not signed in.' })
    return
  }

  res.json({ user: req.user })
})