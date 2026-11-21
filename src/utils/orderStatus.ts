import type { OrderStatus } from '../types/order'

// The normal journey of an order, in order.
export const statusFlow: OrderStatus[] = [
  'placed',
  'processing',
  'shipped',
  'out-for-delivery',
  'delivered',
]

export const statusLabels: Record<OrderStatus, string> = {
  placed: 'Order placed',
  processing: 'Processing',
  shipped: 'Shipped',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

// Friendly sentences, used as the default note for each update.
export const statusDescriptions: Record<OrderStatus, string> = {
  placed: 'We have received your order.',
  processing: 'We are preparing your order.',
  shipped: 'Your order has left our shop and is on its way.',
  'out-for-delivery': 'Your order is out for delivery today.',
  delivered: 'Your order has been delivered.',
  cancelled: 'This order was cancelled.',
}

// Colours for the little status badges.
export const statusBadgeStyles: Record<OrderStatus, string> = {
  placed: 'bg-champagne text-ink',
  processing: 'bg-amber-100 text-amber-900',
  shipped: 'bg-noir text-cream',
  'out-for-delivery': 'bg-sky-100 text-sky-900',
  delivered: 'bg-green-100 text-green-900',
  cancelled: 'bg-red-100 text-red-800',
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && value in statusLabels
}

// The statuses an order can move to from where it is now.
// It can only go forward (skipping steps is allowed), or be cancelled.
// A delivered or cancelled order is closed.
export function getNextStatuses(current: OrderStatus): OrderStatus[] {
  if (current === 'delivered' || current === 'cancelled') return []

  const index = statusFlow.indexOf(current)
  return [...statusFlow.slice(index + 1), 'cancelled']
}

export function isPending(status: OrderStatus): boolean {
  return status === 'placed' || status === 'processing'
}

export function isInTransit(status: OrderStatus): boolean {
  return status === 'shipped' || status === 'out-for-delivery'
}