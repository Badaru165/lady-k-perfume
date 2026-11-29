import { useState } from 'react'
import { Link } from 'react-router-dom'
import OrderStatusBadge from '../../components/orders/OrderStatusBadge'
import { useLoad } from '../../hooks/useLoad'
import type { OrderStatus } from '../../types/order'
import { formatDate } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { statusFlow, statusLabels } from '../../utils/orderStatus'
import { fetchAllOrders } from '../../utils/orders'

type Filter = OrderStatus | 'all'

const filters: Filter[] = ['all', ...statusFlow, 'cancelled']

const chipBase =
  'border px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors'

function AdminOrders() {
  const { data, error, loading } = useLoad(fetchAllOrders)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  if (loading) {
    return (
      <p role="status" className="text-sm text-ink/70">
        Loading orders...
      </p>
    )
  }

  if (error || !data) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {error || 'Could not load the orders.'}
      </p>
    )
  }

  const orders = data
  const term = query.trim().toLowerCase()

  const visible = orders.filter((order) => {
    if (filter !== 'all' && order.status !== filter) return false
    if (!term) return true

    return (
      order.id.toLowerCase().includes(term) ||
      order.customer.fullName.toLowerCase().includes(term) ||
      order.customer.email.toLowerCase().includes(term)
    )
  })

  const countFor = (item: Filter) =>
    item === 'all'
      ? orders.length
      : orders.filter((order) => order.status === item).length

  return (
    <div>
      <h2 className="font-display text-2xl">Orders</h2>

      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={`${chipBase} ${
              filter === item
                ? 'border-noir bg-noir text-cream'
                : 'border-ink/30 text-ink/80 hover:border-ink hover:text-ink'
            }`}
          >
            {item === 'all' ? 'All' : statusLabels[item]} ({countFor(item)})
          </button>
        ))}
      </div>

      <div className="mt-6 max-w-sm">
        <label htmlFor="admin-order-search" className="sr-only">
          Search orders
        </label>
        <input
          id="admin-order-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by order number, name or email"
          className="w-full border-b border-ink/40 bg-transparent px-1 py-3 text-ink placeholder:text-ink/50 focus:border-ink focus:outline-none"
        />
      </div>

      <p role="status" className="mt-6 text-sm text-ink/70">
        {visible.length === 1 ? '1 order' : `${visible.length} orders`}
      </p>

      {visible.length === 0 ? (
        <p className="mt-6 border-y border-champagne py-12 text-center text-sm text-ink/70">
          {orders.length === 0
            ? 'No orders yet.'
            : 'No orders match your search.'}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Orders</caption>
            <thead>
              <tr className="border-b border-ink/20 text-xs uppercase tracking-[0.2em] text-ink/60">
                <th scope="col" className="py-3 pr-4 font-normal">Order</th>
                <th scope="col" className="py-3 pr-4 font-normal">Date</th>
                <th scope="col" className="py-3 pr-4 font-normal">Customer</th>
                <th scope="col" className="py-3 pr-4 font-normal">Total</th>
                <th scope="col" className="py-3 pr-4 font-normal">Status</th>
                <th scope="col" className="py-3 font-normal">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne">
              {visible.map((order) => (
                <tr key={order.id}>
                  <th scope="row" className="py-4 pr-4 font-medium">
                    {order.id}
                  </th>
                  <td className="py-4 pr-4 text-ink/80">{formatDate(order.createdAt)}</td>
                  <td className="py-4 pr-4">
                    {order.customer.fullName}
                    <span className="block text-xs text-ink/60">{order.customer.email}</span>
                  </td>
                  <td className="py-4 pr-4">{formatPrice(order.total)}</td>
                  <td className="py-4 pr-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-4 text-right">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      aria-label={`Manage order ${order.id}`}
                      className="text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-ink"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminOrders