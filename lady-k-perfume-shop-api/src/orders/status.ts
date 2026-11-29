// The same statuses and rules as the frontend.
export const orderStatuses = [
  'placed',
  'processing',
  'shipped',
  'out-for-delivery',
  'delivered',
  'cancelled',
] as const

export type OrderStatus = (typeof orderStatuses)[number]

// The normal journey of an order, in order.
export const statusFlow: OrderStatus[] = [
  'placed',
  'processing',
  'shipped',
  'out-for-delivery',
  'delivered',
]

// Friendly sentences, used as the default note for each update.
export const statusDescriptions: Record<OrderStatus, string> = {
  placed: 'We have received your order.',
  processing: 'We are preparing your order.',
  shipped: 'Your order has left our shop and is on its way.',
  'out-for-delivery': 'Your order is out for delivery today.',
  delivered: 'Your order has been delivered.',
  cancelled: 'This order was cancelled.',
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (orderStatuses as readonly string[]).includes(value)
  )
}

// Where an order can go from its current status: forward (skipping steps is
// allowed), or cancelled. A delivered or cancelled order is closed.
export function getNextStatuses(current: OrderStatus): OrderStatus[] {
  if (current === 'delivered' || current === 'cancelled') return []

  const index = statusFlow.indexOf(current)
  return [...statusFlow.slice(index + 1), 'cancelled']
}