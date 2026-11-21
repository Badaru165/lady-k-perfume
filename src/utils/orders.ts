import { getTotals } from '../config/shop'
import type { CartItem } from '../types'
import type {
  CustomerDetails,
  Order,
  OrderStatus,
  PaymentMethod,
  TrackingEvent,
} from '../types/order'
import { isOrderStatus, statusDescriptions } from './orderStatus'

const STORAGE_KEY = 'ladyk-orders'
const MAX_SAVED_ORDERS = 200

export function paymentLabel(method: PaymentMethod): string {
  return method === 'demo-card'
    ? 'Card payment (demo, nothing was charged)'
    : 'Pay on delivery'
}

function createOrderId(): string {
  const time = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `LK-${time}-${random}`
}

// A made-up tracking number for the demo, for example LKT-48291037.
export function generateTrackingNumber(): string {
  return `LKT-${Math.floor(10000000 + Math.random() * 90000000)}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isTrackingEvent(value: unknown): value is TrackingEvent {
  return (
    isRecord(value) &&
    isOrderStatus(value.status) &&
    typeof value.at === 'string' &&
    typeof value.note === 'string'
  )
}

// Turns whatever was saved into a complete Order, or null if it is unusable.
// Orders saved before tracking existed get a default one-line history.
function normalizeOrder(value: unknown): Order | null {
  if (!isRecord(value)) return null

  if (
    typeof value.id !== 'string' ||
    !Array.isArray(value.items) ||
    typeof value.total !== 'number' ||
    !isRecord(value.customer)
  ) {
    return null
  }

  const createdAt =
    typeof value.createdAt === 'string' ? value.createdAt : new Date().toISOString()
  const status: OrderStatus = isOrderStatus(value.status) ? value.status : 'placed'
  const events = Array.isArray(value.events) ? value.events.filter(isTrackingEvent) : []

  return {
    ...(value as unknown as Order),
    createdAt,
    status,
    events:
      events.length > 0
        ? events
        : [{ status: 'placed', at: createdAt, note: statusDescriptions.placed }],
  }
}

function loadOrders(): Order[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []

    return parsed.flatMap((item) => {
      const order = normalizeOrder(item)
      return order ? [order] : []
    })
  } catch {
    return []
  }
}

function saveAll(orders: Order[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(orders.slice(0, MAX_SAVED_ORDERS)),
    )
  } catch {
    // Storage can be full or blocked (for example in private mode).
  }
}

export function createOrder(
  items: CartItem[],
  customer: CustomerDetails,
  paymentMethod: PaymentMethod,
): Order {
  const subtotal = items.reduce((total, line) => total + line.price * line.quantity, 0)
  const { shipping, total } = getTotals(subtotal)
  const createdAt = new Date().toISOString()

  return {
    id: createOrderId(),
    createdAt,
    items: items.map((line) => ({ ...line })),
    customer: {
      fullName: customer.fullName.trim(),
      email: customer.email.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
      state: customer.state.trim(),
      country: customer.country.trim(),
      notes: customer.notes.trim(),
    },
    paymentMethod,
    subtotal,
    shipping,
    total,
    status: 'placed',
    events: [{ status: 'placed', at: createdAt, note: statusDescriptions.placed }],
  }
}

export function saveOrder(order: Order): void {
  saveAll([order, ...loadOrders()])
}

export function getOrder(id: string | undefined): Order | undefined {
  return loadOrders().find((order) => order.id === id)
}

// All saved orders placed with this email address (newest first).
export function getOrdersByEmail(email: string): Order[] {
  const wanted = email.trim().toLowerCase()

  return loadOrders().filter(
    (order) => order.customer.email.trim().toLowerCase() === wanted,
  )
}

// Used by the Track page: the order number AND the email must both match.
export function getOrderByIdAndEmail(
  id: string,
  email: string,
): Order | undefined {
  const wantedId = id.trim().toUpperCase()
  const wantedEmail = email.trim().toLowerCase()

  return loadOrders().find(
    (order) =>
      order.id.toUpperCase() === wantedId &&
      order.customer.email.trim().toLowerCase() === wantedEmail,
  )
}

// Every order, newest first (for the admin dashboard).
export function getAllOrders(): Order[] {
  return loadOrders().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export type StatusUpdate = {
  status: OrderStatus
  note: string
  location: string
  trackingNumber: string
  carrier: string
}

// Moves an order to a new status and adds a line to its history.
// Returns the updated order, or undefined if the order was not found.
export function updateOrderStatus(
  id: string,
  update: StatusUpdate,
): Order | undefined {
  const orders = loadOrders()
  const current = orders.find((order) => order.id === id)
  if (!current) return undefined

  const location = update.location.trim()

  const event: TrackingEvent = {
    status: update.status,
    at: new Date().toISOString(),
    note: update.note.trim() || statusDescriptions[update.status],
    ...(location ? { location } : {}),
  }

  const updated: Order = {
    ...current,
    status: update.status,
    events: [...current.events, event],
    trackingNumber: update.trackingNumber.trim() || current.trackingNumber,
    carrier: update.carrier.trim() || current.carrier,
  }

  saveAll(orders.map((order) => (order.id === id ? updated : order)))
  return updated
}

// Adds orders (used for the sample data). Orders whose number already exists are skipped.
export function addOrders(newOrders: Order[]): void {
  const existing = loadOrders()
  const known = new Set(existing.map((order) => order.id))
  const fresh = newOrders.filter((order) => !known.has(order.id))

  saveAll([...fresh, ...existing])
}

export function clearOrders(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to do if storage is blocked.
  }
}