import { randomBytes } from 'node:crypto'
import { execute, many, one, withTransaction } from '../db/database'
import { isOrderStatus, statusDescriptions } from './status'
import type { OrderStatus } from './status'

type OrderRow = {
  id: string
  user_id: string | null
  customer_name: string
  email: string
  phone: string
  address: string
  city: string
  lga: string
  state: string
  country: string
  notes: string
  payment_method: string
  subtotal: number
  shipping: number
  total: number
  status: string
  tracking_number: string | null
  carrier: string | null
  created_at: Date
}

type ItemRow = {
  product_id: string | null
  name: string
  size: string
  price: number
  quantity: number
}

type EventRow = {
  status: string
  note: string
  location: string | null
  created_at: Date
}

export type OrderDto = {
  id: string
  createdAt: string
  items: {
    productId: string
    name: string
    size: string
    price: number
    quantity: number
  }[]
  customer: {
    fullName: string
    email: string
    phone: string
    address: string
    city: string
    lga: string
    state: string
    country: string
    notes: string
  }
  paymentMethod: string
  subtotal: number
  shipping: number
  total: number
  status: OrderStatus
  events: {
    status: OrderStatus
    at: string
    note: string
    location?: string
  }[]
  trackingNumber?: string
  carrier?: string
}

async function toOrder(row: OrderRow): Promise<OrderDto> {
  const items = await many<ItemRow>(
    'SELECT product_id, name, size, price, quantity FROM order_items WHERE order_id = $1 ORDER BY id',
    [row.id],
  )

  const events = await many<EventRow>(
    'SELECT status, note, location, created_at FROM order_events WHERE order_id = $1 ORDER BY id',
    [row.id],
  )

  return {
    id: row.id,
    createdAt: row.created_at.toISOString(),

    items: items.map((item) => ({
      productId: item.product_id ?? '',
      name: item.name,
      size: item.size,
      price: item.price,
      quantity: item.quantity,
    })),

    customer: {
      fullName: row.customer_name,
      email: row.email,
      phone: row.phone,
      address: row.address,
      city: row.city,
      lga: row.lga,
      state: row.state,
      country: row.country,
      notes: row.notes,
    },

    paymentMethod: row.payment_method,
    subtotal: row.subtotal,
    shipping: row.shipping,
    total: row.total,

    status: isOrderStatus(row.status) ? row.status : 'placed',

    events: events.map((event) => ({
      status: isOrderStatus(event.status) ? event.status : 'placed',
      at: event.created_at.toISOString(),
      note: event.note,
      ...(event.location ? { location: event.location } : {}),
    })),

    ...(row.tracking_number
      ? { trackingNumber: row.tracking_number }
      : {}),

    ...(row.carrier ? { carrier: row.carrier } : {}),
  }
}

export async function getOrderById(
  id: string,
): Promise<OrderDto | undefined> {
  const row = await one<OrderRow>(
    'SELECT * FROM orders WHERE id = $1',
    [id],
  )

  return row ? toOrder(row) : undefined
}

export async function listOrdersForUser(
  userId: string,
  email: string,
): Promise<OrderDto[]> {
  const rows = await many<OrderRow>(
    'SELECT * FROM orders WHERE user_id = $1 OR email = $2 ORDER BY created_at DESC',
    [userId, email.toLowerCase()],
  )

  return Promise.all(rows.map(toOrder))
}

export async function listAllOrders(): Promise<OrderDto[]> {
  const rows = await many<OrderRow>(
    'SELECT * FROM orders ORDER BY created_at DESC',
  )

  return Promise.all(rows.map(toOrder))
}

export async function findOrderForTracking(
  id: string,
  email: string,
): Promise<OrderDto | undefined> {
  const row = await one<OrderRow>(
    'SELECT * FROM orders WHERE upper(id) = upper($1) AND email = $2',
    [id, email.toLowerCase()],
  )

  return row ? toOrder(row) : undefined
}

function createOrderId(): string {
  const time = Date.now().toString(36).toUpperCase()
  const random = randomBytes(2).toString('hex').toUpperCase()

  return `LK-${time}-${random}`
}

export type NewOrderLine = {
  productId: string
  name: string
  size: string
  price: number
  quantity: number
}

export type NewOrder = {
  userId: string | null
  customer: OrderDto['customer']
  paymentMethod: string
  lines: NewOrderLine[]
  subtotal: number
  shipping: number
  total: number
}

export async function insertOrder(
  input: NewOrder,
): Promise<OrderDto> {
  const id = createOrderId()
  const now = new Date()

  await withTransaction(async (client) => {
    const c = input.customer

    await execute(
      `INSERT INTO orders
         (id, user_id, customer_name, email, phone, address, city, lga, state, country,
          notes, payment_method, subtotal, shipping, total, status, created_at)
       VALUES
         ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'placed', $16)`,
      [
        id,
        input.userId,
        c.fullName,
        c.email,
        c.phone,
        c.address,
        c.city,
        c.lga,
        c.state,
        c.country,
        c.notes,
        input.paymentMethod,
        input.subtotal,
        input.shipping,
        input.total,
        now,
      ],
      client,
    )

    for (const line of input.lines) {
      await execute(
        `INSERT INTO order_items
           (order_id, product_id, name, size, price, quantity)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          id,
          line.productId,
          line.name,
          line.size,
          line.price,
          line.quantity,
        ],
        client,
      )
    }

    await execute(
      `INSERT INTO order_events
         (order_id, status, note, location, created_at)
       VALUES ($1, 'placed', $2, NULL, $3)`,
      [id, statusDescriptions.placed, now],
      client,
    )
  })

  const order = await getOrderById(id)

  if (!order) {
    throw new Error('The order was saved but could not be read back.')
  }

  return order
}

export type StatusUpdate = {
  status: OrderStatus
  note: string
  location: string
  trackingNumber: string
  carrier: string
}

export async function applyStatusUpdate(
  id: string,
  update: StatusUpdate,
): Promise<OrderDto | undefined> {
  await withTransaction(async (client) => {
    await execute(
      `UPDATE orders
       SET status = $2,
           tracking_number = COALESCE(NULLIF($3, ''), tracking_number),
           carrier = COALESCE(NULLIF($4, ''), carrier)
       WHERE id = $1`,
      [id, update.status, update.trackingNumber, update.carrier],
      client,
    )

    await execute(
      `INSERT INTO order_events
         (order_id, status, note, location, created_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        id,
        update.status,
        update.note || statusDescriptions[update.status],
        update.location || null,
        new Date(),
      ],
      client,
    )
  })

  return getOrderById(id)
}