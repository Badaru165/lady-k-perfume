import { Router } from 'express'
import { requireAdmin } from '../auth/middleware'
import { roleSchema } from '../auth/schemas'
import { execute, many, one } from '../db/database'
import { asyncHandler } from '../utils/asyncHandler'
import { param } from '../utils/params'
import { validationError } from '../utils/validation'

export const adminRouter = Router()

// Every route in this file is for admins only. The server checks it, whatever
// the frontend shows or hides.
adminRouter.use(requireAdmin)

type UserListRow = {
  id: string
  name: string
  email: string
  role: string
  created_at: Date
}

// GET /api/admin/users
adminRouter.get(
  '/users',
  asyncHandler(async (_req, res) => {
    const rows = await many<UserListRow>(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at',
    )

    res.json(
      rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
        createdAt: row.created_at.toISOString(),
      })),
    )
  }),
)

// PATCH /api/admin/users/:id/role   body: { "role": "admin" }
adminRouter.patch(
  '/users/:id/role',
  asyncHandler(async (req, res) => {
    const parsed = roleSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    const target = await one<{ id: string; name: string; email: string }>(
      'SELECT id, name, email FROM users WHERE id = $1',
      [param(req.params.id)],
    )

    if (!target) {
      res.status(404).json({ error: 'User not found.' })
      return
    }

    // An admin can't change their own role, so there is always at least one admin.
    if (target.id === req.user?.id) {
      res.status(400).json({ error: 'You cannot change your own role.' })
      return
    }

    await execute('UPDATE users SET role = $1 WHERE id = $2', [
      parsed.data.role,
      target.id,
    ])

    res.json({
      user: {
        id: target.id,
        name: target.name,
        email: target.email,
        role: parsed.data.role,
      },
    })
  }),
)