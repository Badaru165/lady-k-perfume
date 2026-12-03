import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { requireAuth } from '../auth/middleware'
import { one } from '../db/database'
import { MAX_QUANTITY, getTotals } from '../orders/pricing'
import {
  findOrderForTracking,
  getOrderById,
  insertOrder,
  listOrdersForUser,
} from '../orders/repository'
import type { NewOrderLine } from '../orders/repository'
import { createOrderSchema, trackSchema } from '../orders/schemas'
import { asyncHandler } from '../utils/asyncHandler'
import { param } from '../utils/params'
import { validationError } from '../utils/validation'
import { sendNewOrderEmail } from '../services/email'

export const ordersRouter = Router()

// Slows down people who place or look up lots of orders very quickly.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in a few minutes.' },
})

// POST /api/orders: place an order (guests can too)
ordersRouter.post(
  '/',
  limiter,
  asyncHandler(async (req, res) => {
    const parsed = createOrderSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    const { items, customer, paymentMethod } = parsed.data

    // If the same product and size appears twice, add the quantities together.
    const wanted = new Map<
      string,
      { productId: string; size: string; quantity: number }
    >()

    for (const item of items) {
      const key = `${item.productId}|${item.size}`
      const existing = wanted.get(key)

      if (existing) {
        existing.quantity += item.quantity
      } else {
        wanted.set(key, { ...item })
      }
    }

    // Look every line up in the DATABASE. The price always comes from here.
    const lines: NewOrderLine[] = []

    for (const line of wanted.values()) {
      if (line.quantity > MAX_QUANTITY) {
        res.status(400).json({
          error: `You can order at most ${MAX_QUANTITY} of one size.`,
        })
        return
      }

      const product = await one<{ id: string; name: string; in_stock: boolean }>(
        'SELECT id, name, in_stock FROM products WHERE id = $1',
        [line.productId],
      )

      if (!product) {
        res.status(400).json({
          error: 'One of the products in your cart no longer exists.',
        })
        return
      }

      if (!product.in_stock) {
        res.status(409).json({ error: `${product.name} is out of stock.` })
        return
      }

      const size = await one<{ price: number }>(
        'SELECT price FROM product_sizes WHERE product_id = $1 AND label = $2',
        [product.id, line.size],
      )

      if (!size) {
        res.status(400).json({
          error: `${product.name} is not available in "${line.size}".`,
        })
        return
      }

      lines.push({
        productId: product.id,
        name: product.name,
        size: line.size,
        price: size.price,
        quantity: line.quantity,
      })
    }

    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
    const { shipping, total } = getTotals(subtotal)

    const order = await insertOrder({
  userId: req.user?.id ?? null,
  customer,
  paymentMethod,
  lines,
  subtotal,
  shipping,
  total,
})

try {
  await sendNewOrderEmail(order)
} catch (emailError) {
  console.error('Order notification email failed:', emailError)
}

res.status(201).json({ order })
  }),
)

// POST /api/orders/track: the public tracking page. Needs the order number AND the email.
ordersRouter.post(
  '/track',
  limiter,
  asyncHandler(async (req, res) => {
    const parsed = trackSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    const order = await findOrderForTracking(parsed.data.orderId, parsed.data.email)

    // The same answer whether the number or the email was wrong.
    if (!order) {
      res.status(404).json({
        error: "We couldn't find an order with those details.",
      })
      return
    }

    res.json({ order })
  }),
)

// GET /api/orders/mine: the signed-in customer's orders
ordersRouter.get(
  '/mine',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = req.user

    if (!user) {
      res.status(401).json({ error: 'Please sign in.' })
      return
    }

    res.json(await listOrdersForUser(user.id, user.email))
  }),
)

// GET /api/orders/:id: one order, for its owner or an admin
ordersRouter.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = req.user
    const order = await getOrderById(param(req.params.id))

    let allowed = false

    if (order && user) {
      allowed =
        user.role === 'admin' ||
        user.email === order.customer.email ||
        (await one('SELECT 1 AS ok FROM orders WHERE id = $1 AND user_id = $2', [
          order.id,
          user.id,
        ])) !== undefined
    }

    // "Not found" even for other people's orders, so the server doesn't confirm
    // that an order number exists.
    if (!order || !allowed) {
      res.status(404).json({ error: 'Order not found.' })
      return
    }

    res.json({ order })
  }),
)