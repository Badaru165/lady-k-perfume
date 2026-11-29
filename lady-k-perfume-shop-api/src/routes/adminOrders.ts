import { Router } from 'express'
import { requireAdmin } from '../auth/middleware'
import { many, one } from '../db/database'
import {
  applyStatusUpdate,
  getOrderById,
  listAllOrders,
} from '../orders/repository'
import { statusUpdateSchema } from '../orders/schemas'
import { getNextStatuses, isOrderStatus } from '../orders/status'
import { asyncHandler } from '../utils/asyncHandler'
import { param } from '../utils/params'
import { validationError } from '../utils/validation'

export const adminOrdersRouter = Router()

// Everything here is for admins only. The server checks it every time.
adminOrdersRouter.use(requireAdmin)

// GET /api/admin/orders?status=shipped&q=ada
adminOrdersRouter.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : ''
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : ''

    const orders = (await listAllOrders()).filter((order) => {
      if (status && order.status !== status) return false
      if (!q) return true

      return (
        order.id.toLowerCase().includes(q) ||
        order.customer.fullName.toLowerCase().includes(q) ||
        order.customer.email.includes(q)
      )
    })

    res.json(orders)
  }),
)

// GET /api/admin/orders/:id
adminOrdersRouter.get(
  '/orders/:id',
  asyncHandler(async (req, res) => {
    const order = await getOrderById(param(req.params.id))

    if (!order) {
      res.status(404).json({ error: 'Order not found.' })
      return
    }

    res.json({ order })
  }),
)

// PATCH /api/admin/orders/:id/status
adminOrdersRouter.patch(
  '/orders/:id/status',
  asyncHandler(async (req, res) => {
    const parsed = statusUpdateSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    const order = await getOrderById(param(req.params.id))

    if (!order) {
      res.status(404).json({ error: 'Order not found.' })
      return
    }

    const { status, note, location, trackingNumber, carrier } = parsed.data

    // The rule: an order only moves forward, or is cancelled.
    if (!isOrderStatus(status) || !getNextStatuses(order.status).includes(status)) {
      res.status(400).json({
        error: `An order that is "${order.status}" cannot be changed to "${status}".`,
      })
      return
    }

    // Shipping an order needs a carrier and a tracking number.
    if (status === 'shipped') {
      const fields: Record<string, string> = {}

      if (!(carrier || order.carrier)) {
        fields.carrier = 'Enter the carrier or courier name.'
      }

      if (!(trackingNumber || order.trackingNumber)) {
        fields.trackingNumber = 'Enter a tracking number.'
      }

      if (Object.keys(fields).length > 0) {
        res.status(400).json({
          error: 'A shipped order needs a carrier and a tracking number.',
          fields,
        })
        return
      }
    }

    const updated = await applyStatusUpdate(order.id, {
      status,
      note,
      location,
      trackingNumber,
      carrier,
    })

    res.json({ order: updated })
  }),
)

// GET /api/admin/stats: the dashboard numbers, worked out by the database
adminOrdersRouter.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const count = async (sql: string) =>
      (await one<{ count: number }>(sql))?.count ?? 0

    const byStatus = await many<{ status: string; count: number }>(
      'SELECT status, COUNT(*) AS count FROM orders GROUP BY status',
    )

    const statusCount = (...names: string[]) =>
      byStatus
        .filter((row) => names.includes(row.status))
        .reduce((sum, row) => sum + row.count, 0)

    const revenue =
      (
        await one<{ revenue: number }>(
          "SELECT COALESCE(SUM(total), 0) AS revenue FROM orders WHERE status <> 'cancelled'",
        )
      )?.revenue ?? 0

    res.json({
      totalProducts: await count('SELECT COUNT(*) AS count FROM products'),
      outOfStock: await count(
        'SELECT COUNT(*) AS count FROM products WHERE in_stock = false',
      ),
      totalOrders: await count('SELECT COUNT(*) AS count FROM orders'),
      pendingOrders: statusCount('placed', 'processing'),
      inTransitOrders: statusCount('shipped', 'out-for-delivery'),
      completedOrders: statusCount('delivered'),
      cancelledOrders: statusCount('cancelled'),
      // People who registered, plus guests who ordered, without counting anyone twice.
      totalCustomers: await count(
        `SELECT COUNT(*) AS count FROM (
           SELECT email FROM orders
           UNION
           SELECT email FROM users WHERE role = 'customer'
         ) AS people`,
      ),
      revenue, // cancelled orders don't count
    })
  }),
)