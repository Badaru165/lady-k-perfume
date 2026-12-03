import { Router } from 'express'
import { z } from 'zod'

import { requireAdmin } from '../auth/middleware'
import { config } from '../config'
import { pool } from '../db/database'
import { asyncHandler } from '../utils/asyncHandler'
import { validationError } from '../utils/validation'

export const pushRouter = Router()

const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  expirationTime: z.number().int().positive().nullable().optional(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
})

// GET /api/push/public-key
// The website needs this key to request permission for notifications.
pushRouter.get('/public-key', (_req, res) => {
  if (!config.vapidPublicKey) {
    res.status(503).json({ error: 'Push notifications are not configured.' })
    return
  }

  res.json({ publicKey: config.vapidPublicKey })
})

// POST /api/push/subscribe
// Registers the signed-in administrator's phone.
pushRouter.post(
  '/subscribe',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = subscriptionSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    const { endpoint, expirationTime, keys } = parsed.data

    await pool.query(
      `INSERT INTO push_subscriptions
        (endpoint, user_id, p256dh, auth, expiration_time)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (endpoint)
       DO UPDATE SET
         user_id = EXCLUDED.user_id,
         p256dh = EXCLUDED.p256dh,
         auth = EXCLUDED.auth,
         expiration_time = EXCLUDED.expiration_time,
         created_at = now()`,
      [
        endpoint,
        req.user!.id,
        keys.p256dh,
        keys.auth,
        expirationTime ?? null,
      ],
    )

    res.status(201).json({ message: 'Device registered for notifications.' })
  }),
)

// DELETE /api/push/subscribe
// Removes this phone's registration for the signed-in administrator.
pushRouter.delete(
  '/subscribe',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = z.object({
      endpoint: z.string().url(),
    }).safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    await pool.query(
      `DELETE FROM push_subscriptions
       WHERE endpoint = $1 AND user_id = $2`,
      [parsed.data.endpoint, req.user!.id],
    )

    res.status(204).end()
  }),
)