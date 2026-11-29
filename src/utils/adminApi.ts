import { api } from '../lib/api'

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

export type AdminCustomer = {
  email: string
  name: string
  hasAccount: boolean
  orders: number
  spent: number
  lastOrderAt: string | null
}

export type AdminUser = {
  id: string
  name: string
  email: string
  role: 'customer' | 'admin'
  createdAt: string
}

export const fetchStats = () => api<AdminStats>('/admin/stats')
export const fetchCustomers = () => api<AdminCustomer[]>('/admin/customers')
export const fetchUsers = () => api<AdminUser[]>('/admin/users')

export async function changeUserRole(
  id: string,
  role: 'customer' | 'admin',
): Promise<void> {
  await api(`/admin/users/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    body: { role },
  })
}