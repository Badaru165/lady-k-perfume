import type { CartItem } from './index'

export type PaymentMethod = 'demo-card' | 'pay-on-delivery'

// Where an order is in its journey. 'cancelled' is outside the normal journey.
export type OrderStatus =
  | 'placed'
  | 'processing'
  | 'shipped'
  | 'out-for-delivery'
  | 'delivered'
  | 'cancelled'

// One line in an order's history, for example "Shipped, 12 Nov, 10:30".
export type TrackingEvent = {
  status: OrderStatus
  at: string // an ISO date, for example 2026-11-13T10:00:00.000Z
  note: string
  location?: string
}

export type CustomerDetails = {
  fullName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  country: string
  notes: string
}

export type Order = {
  id: string
  createdAt: string
  items: CartItem[]
  customer: CustomerDetails
  paymentMethod: PaymentMethod
  subtotal: number
  shipping: number
  total: number
  status: OrderStatus
  events: TrackingEvent[] // the history, oldest first
  trackingNumber?: string
  carrier?: string
}