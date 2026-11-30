import type { CartItem } from './index'

export type PaymentMethod = 'bank-transfer'

export type OrderStatus =
  | 'placed'
  | 'processing'
  | 'shipped'
  | 'out-for-delivery'
  | 'delivered'
  | 'cancelled'

export type TrackingEvent = {
  status: OrderStatus
  at: string
  note: string
  location?: string
}

export type CustomerDetails = {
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
  events: TrackingEvent[]
  trackingNumber?: string
  carrier?: string
}