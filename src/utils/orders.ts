import { api, ApiError } from '../lib/api'
import type { CartItem } from '../types'
import type {
  CustomerDetails,
  Order,
  OrderStatus,
  PaymentMethod,
} from '../types/order'
export function paymentLabel(method: PaymentMethod): string {
  return method === 'bank-transfer' ? 'Bank transfer' : 'Bank transfer'
}
// A made-up tracking number for the admin form, for example LKT-48291037.
export function generateTrackingNumber(): string {
  return `LKT-${Math.floor(10000000 + Math.random() * 90000000)}`
}
// A missing order is "not found" (null), not a crash.
async function orNull(request: () => Promise<Order>): Promise<Order | null> {
  try {
    return await request()
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 401)
    ) {
      return null
    }
    throw error
  }
}
// Places an order. The server looks up the real prices.
export async function placeOrder(
  items: CartItem[],
  customer: CustomerDetails,
  paymentMethod: PaymentMethod,
): Promise<Order> {
  const { order } = await api<{ order: Order }>('/orders', {
    method: 'POST',
    body: {
      items: items.map((item) => ({
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
      })),
      customer,
      paymentMethod,
    },
  })
  return order
}
export const fetchMyOrders = () => api<Order[]>('/orders/mine')
// One order, for its owner (signed in) or an admin.
export const fetchOrder = (id: string) =>
  orNull(
    async () =>
      (
        await api<{ order: Order }>(
          `/orders/${encodeURIComponent(id)}`,
        )
      ).order,
  )
// The public tracking page: the order number AND the email must match.
export const trackOrder = (orderId: string, email: string) =>
  orNull(
    async () =>
      (
        await api<{ order: Order }>('/orders/track', {
          method: 'POST',
          body: { orderId, email },
        })
      ).order,
  )
// ---------- Admin ----------
export const fetchAllOrders = () => api<Order[]>('/admin/orders')
export const fetchAdminOrder = (id: string) =>
  orNull(
    async () =>
      (
        await api<{ order: Order }>(
          `/admin/orders/${encodeURIComponent(id)}`,
        )
      ).order,
  )
export type StatusUpdate = {
  status: OrderStatus
  note: string
  location: string
  trackingNumber: string
  carrier: string
}
export async function updateOrderStatus(
  id: string,
  update: StatusUpdate,
): Promise<Order> {
  const { order } = await api<{ order: Order }>(
    `/admin/orders/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: update },
  )
  return order
}