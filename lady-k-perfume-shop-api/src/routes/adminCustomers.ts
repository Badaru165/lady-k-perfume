import { Router } from 'express'
import { requireAdmin } from '../auth/middleware'
import { many } from '../db/database'
import { asyncHandler } from '../utils/asyncHandler'

export const adminCustomersRouter = Router()

adminCustomersRouter.use(requireAdmin)

type CustomerRow = {
  email: string
  name: string
  has_account: boolean
  orders: number
  spent: number
  last_order_at: Date | null
}

// GET /api/admin/customers: people who registered, plus guests who ordered
adminCustomersRouter.get(
  '/customers',
  asyncHandler(async (_req, res) => {
    const rows = await many<CustomerRow>(`
      WITH order_stats AS (
        SELECT email,
               MAX(customer_name) AS name,
               COUNT(*)::int AS orders,
               COALESCE(SUM(total) FILTER (WHERE status <> 'cancelled'), 0) AS spent,
               MAX(created_at) AS last_order_at
        FROM orders
        GROUP BY email
      )
      SELECT COALESCE(u.email, o.email) AS email,
             COALESCE(u.name, o.name) AS name,
             (u.id IS NOT NULL) AS has_account,
             COALESCE(o.orders, 0) AS orders,
             COALESCE(o.spent, 0) AS spent,
             o.last_order_at
      FROM (SELECT id, name, email FROM users WHERE role = 'customer') u
      FULL OUTER JOIN order_stats o ON o.email = u.email
      ORDER BY o.last_order_at DESC NULLS LAST, name
    `)

    res.json(
      rows.map((row) => ({
        email: row.email,
        name: row.name,
        hasAccount: row.has_account,
        orders: row.orders,
        spent: row.spent,
        lastOrderAt: row.last_order_at ? row.last_order_at.toISOString() : null,
      })),
    )
  }),
)