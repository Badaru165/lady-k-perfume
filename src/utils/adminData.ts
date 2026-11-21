import { getTotals } from '../config/shop'
import { isAdminEmail } from '../config/admin'
import { products } from '../data/products'
import type { CartItem } from '../types'
import type {
  Order,
  OrderStatus,
  PaymentMethod,
  TrackingEvent,
} from '../types/order'
import {
  isInTransit,
  isPending,
  statusDescriptions,
  statusFlow,
} from './orderStatus'

const ACCOUNTS_KEY = 'ladyk-accounts'
const HOUR = 60 * 60 * 1000

// ---------- Numbers for the overview ----------

export type AdminStats = {
  totalProducts: number
  outOfStock: number
  totalOrders: number
  pendingOrders: number
  inTransitOrders: number
  completedOrders: number
  cancelledOrders: number
  totalCustomers: number
  revenue: number
}

export function getAdminStats(orders: Order[]): AdminStats {
  return {
    totalProducts: products.length,
    outOfStock: products.filter((product) => !product.inStock).length,
    totalOrders: orders.length,
    pendingOrders: orders.filter((order) => isPending(order.status)).length,
    inTransitOrders: orders.filter((order) => isInTransit(order.status)).length,
    completedOrders: orders.filter((order) => order.status === 'delivered').length,
    cancelledOrders: orders.filter((order) => order.status === 'cancelled').length,
    totalCustomers: getCustomers(orders).length,
    // Cancelled orders don't count as money earned.
    revenue: orders
      .filter((order) => order.status !== 'cancelled')
      .reduce((total, order) => total + order.total, 0),
  }
}

// ---------- Customers ----------

export type CustomerSummary = {
  email: string
  name: string
  orders: number
  spent: number
  lastOrderAt: string | null
  hasAccount: boolean
}

function loadAccountSummaries(): { name: string; email: string }[] {
  try {
    const saved = localStorage.getItem(ACCOUNTS_KEY)
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []

    return parsed.flatMap((item) => {
      if (typeof item !== 'object' || item === null) return []
      const account = item as Record<string, unknown>

      return typeof account.name === 'string' && typeof account.email === 'string'
        ? [{ name: account.name, email: account.email }]
        : []
    })
  } catch {
    return []
  }
}

// Customers are people who registered here, or who placed an order.
export function getCustomers(orders: Order[]): CustomerSummary[] {
  const byEmail = new Map<string, CustomerSummary>()

  for (const account of loadAccountSummaries()) {
    const email = account.email.trim().toLowerCase()
    if (isAdminEmail(email)) continue // admins are not customers

    byEmail.set(email, {
      email,
      name: account.name,
      orders: 0,
      spent: 0,
      lastOrderAt: null,
      hasAccount: true,
    })
  }

  for (const order of orders) {
    const email = order.customer.email.trim().toLowerCase()

    const customer: CustomerSummary = byEmail.get(email) ?? {
      email,
      name: order.customer.fullName,
      orders: 0,
      spent: 0,
      lastOrderAt: null,
      hasAccount: false,
    }

    customer.orders += 1
    if (order.status !== 'cancelled') customer.spent += order.total
    if (!customer.lastOrderAt || order.createdAt > customer.lastOrderAt) {
      customer.lastOrderAt = order.createdAt
    }

    byEmail.set(email, customer)
  }

  // Most recent activity first. People with no orders go last.
  return [...byEmail.values()].sort((a, b) =>
    (b.lastOrderAt ?? '').localeCompare(a.lastOrderAt ?? ''),
  )
}

// ---------- Sample orders (for demos) ----------

type SampleSpec = {
  id: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  hoursAgo: number
  status: OrderStatus
  payment: PaymentMethod
  // [product id, size number (0 = first), quantity]
  lines: [string, number, number][]
}

const sampleSpecs: SampleSpec[] = [
  {
    id: 'LK-DEMO-0001',
    name: 'Amara Okafor',
    email: 'amara@example.com',
    phone: '+234 800 000 0001',
    address: '12 Sample Street',
    city: 'Lagos',
    state: 'Lagos',
    hoursAgo: 150,
    status: 'delivered',
    payment: 'demo-card',
    lines: [['1', 0, 1], ['3', 0, 1]],
  },
  {
    id: 'LK-DEMO-0002',
    name: 'Tunde Bello',
    email: 'tunde@example.com',
    phone: '+234 800 000 0002',
    address: '5 Example Avenue',
    city: 'Abuja',
    state: 'FCT',
    hoursAgo: 80,
    status: 'out-for-delivery',
    payment: 'pay-on-delivery',
    lines: [['2', 1, 1]],
  },
  {
    id: 'LK-DEMO-0003',
    name: 'Chioma Eze',
    email: 'chioma@example.com',
    phone: '+234 800 000 0003',
    address: '28 Placeholder Road',
    city: 'Port Harcourt',
    state: 'Rivers',
    hoursAgo: 50,
    status: 'shipped',
    payment: 'demo-card',
    lines: [['4', 0, 1], ['7', 0, 2]],
  },
  {
    id: 'LK-DEMO-0004',
    name: 'Ibrahim Musa',
    email: 'ibrahim@example.com',
    phone: '+234 800 000 0004',
    address: '3 Demo Close',
    city: 'Kano',
    state: 'Kano',
    hoursAgo: 10,
    status: 'processing',
    payment: 'pay-on-delivery',
    lines: [['6', 0, 2]],
  },
  {
    id: 'LK-DEMO-0005',
    name: 'Ngozi Adeyemi',
    email: 'ngozi@example.com',
    phone: '+234 800 000 0005',
    address: '9 Test Lane',
    city: 'Ibadan',
    state: 'Oyo',
    hoursAgo: 2,
    status: 'placed',
    payment: 'demo-card',
    lines: [['8', 1, 1]],
  },
  {
    id: 'LK-DEMO-0006',
    name: 'Femi Johnson',
    email: 'femi@example.com',
    phone: '+234 800 000 0006',
    address: '17 Sample Crescent',
    city: 'Enugu',
    state: 'Enugu',
    hoursAgo: 30,
    status: 'cancelled',
    payment: 'demo-card',
    lines: [['5', 0, 1]],
  },
]

// How many hours after the order was placed each step happened.
const stepOffsets: Partial<Record<OrderStatus, number>> = {
  placed: 0,
  processing: 3,
  shipped: 28,
  'out-for-delivery': 52,
  delivered: 70,
}

function buildEvents(
  status: OrderStatus,
  createdAt: number,
  city: string,
): TrackingEvent[] {
  const at = (hours: number) => new Date(createdAt + hours * HOUR).toISOString()

  if (status === 'cancelled') {
    return [
      { status: 'placed', at: at(0), note: statusDescriptions.placed },
      { status: 'cancelled', at: at(5), note: 'Cancelled at the customer’s request.' },
    ]
  }

  const lastIndex = statusFlow.indexOf(status)

  return statusFlow.slice(0, lastIndex + 1).map((step) => {
    const event: TrackingEvent = {
      status: step,
      at: at(stepOffsets[step] ?? 0),
      note: statusDescriptions[step],
    }

    if (step === 'shipped') event.location = 'Dispatch centre'
    if (step === 'out-for-delivery' || step === 'delivered') event.location = city

    return event
  })
}

function buildItems(lines: [string, number, number][]): CartItem[] {
  return lines.flatMap(([productId, sizeIndex, quantity]) => {
    const product = products.find((item) => item.id === productId)
    const size = product?.sizes[sizeIndex]
    if (!product || !size) return []

    return [
      {
        productId: product.id,
        name: product.name,
        size: size.label,
        price: size.price,
        image: product.image,
        quantity,
      },
    ]
  })
}

export function createSampleOrders(): Order[] {
  const now = Date.now()

  return sampleSpecs.map((spec) => {
    const createdAt = now - spec.hoursAgo * HOUR
    const items = buildItems(spec.lines)
    const subtotal = items.reduce((total, line) => total + line.price * line.quantity, 0)
    const { shipping, total } = getTotals(subtotal)
    const hasShipped = isShippedOrLater(spec.status)

    return {
      id: spec.id,
      createdAt: new Date(createdAt).toISOString(),
      items,
      customer: {
        fullName: spec.name,
        email: spec.email,
        phone: spec.phone,
        address: spec.address,
        city: spec.city,
        state: spec.state,
        country: 'Nigeria',
        notes: 'Sample order (demo data)',
      },
      paymentMethod: spec.payment,
      subtotal,
      shipping,
      total,
      status: spec.status,
      events: buildEvents(spec.status, createdAt, spec.city),
      trackingNumber: hasShipped
        ? `LKT-${spec.id.slice(-4)}${spec.id.slice(-4)}`
        : undefined,
      carrier: hasShipped ? 'Demo Courier' : undefined,
    }
  })
}

function isShippedOrLater(status: OrderStatus): boolean {
  return (
    status === 'shipped' ||
    status === 'out-for-delivery' ||
    status === 'delivered'
  )
}