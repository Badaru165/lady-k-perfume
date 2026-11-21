import { useState } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../../components/admin/StatCard'
import OrderStatusBadge from '../../components/orders/OrderStatusBadge'
import Button from '../../components/ui/Button'
import { createSampleOrders, getAdminStats } from '../../utils/adminData'
import { formatDate } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { statusFlow, statusLabels } from '../../utils/orderStatus'
import { addOrders, clearOrders, getAllOrders } from '../../utils/orders'
import type { OrderStatus } from '../../types/order'

const allStatuses: OrderStatus[] = [...statusFlow, 'cancelled']

function AdminOverview() {
  const [orders, setOrders] = useState(getAllOrders)

  const stats = getAdminStats(orders)
  const recent = orders.slice(0, 5)

  // How many orders are at each status, and the biggest group (for the bar widths).
  const counts = allStatuses.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }))
  const biggest = Math.max(1, ...counts.map((item) => item.count))

  const handleSample = () => {
    addOrders(createSampleOrders())
    setOrders(getAllOrders())
  }

  const handleClear = () => {
    if (window.confirm('Delete ALL orders saved in this browser? This cannot be undone.')) {
      clearOrders()
      setOrders([])
    }
  }

  return (
    <div className="space-y-14">
      <div>
        <h2 className="font-display text-2xl">Overview</h2>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label="Total products" value={stats.totalProducts} />
          <StatCard
            label="Out of stock"
            value={stats.outOfStock}
            hint={stats.outOfStock === 0 ? 'Everything is in stock' : undefined}
          />
          <StatCard label="Total orders" value={stats.totalOrders} />
          <StatCard
            label="Pending orders"
            value={stats.pendingOrders}
            hint="Placed or processing"
          />
          <StatCard
            label="In transit"
            value={stats.inTransitOrders}
            hint="Shipped or out for delivery"
          />
          <StatCard
            label="Completed orders"
            value={stats.completedOrders}
            hint="Delivered"
          />
          <StatCard label="Total customers" value={stats.totalCustomers} />
          <StatCard
            label="Revenue"
            value={formatPrice(stats.revenue)}
            hint="Excludes cancelled orders"
          />
          <StatCard label="Cancelled orders" value={stats.cancelledOrders} />
        </dl>
      </div>

      <div>
        <h2 className="font-display text-2xl">Orders by status</h2>

        <ul className="mt-6 space-y-3">
          {counts.map((item) => (
            <li key={item.status} className="flex items-center gap-4 text-sm">
              <span className="w-32 shrink-0 text-ink/80">
                {statusLabels[item.status]}
              </span>
              <span className="h-3 flex-1 bg-champagne">
                <span
                  className="block h-3 bg-noir"
                  style={{ width: `${(item.count / biggest) * 100}%` }}
                />
              </span>
              <span className="w-6 text-right">{item.count}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl">Recent orders</h2>
          <Link
            to="/admin/orders"
            className="text-xs uppercase tracking-[0.25em] underline underline-offset-4 hover:text-ink"
          >
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="mt-6 border-y border-champagne py-10 text-center text-sm text-ink/70">
            No orders yet. Place an order on the shop, or load the sample orders
            below.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-champagne border-y border-champagne">
            {recent.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="font-medium underline underline-offset-4 hover:text-ink"
                  >
                    {order.id}
                  </Link>
                  <p className="mt-1 text-sm text-ink/70">
                    {order.customer.fullName} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <OrderStatusBadge status={order.status} />
                  <span className="font-display text-lg">{formatPrice(order.total)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-ivory p-6">
        <h2 className="font-display text-xl">Demo data</h2>
        <p className="mt-2 max-w-xl text-sm text-ink/80">
          Orders are saved in this browser. Load six sample orders (with
          different statuses and tracking histories) to try the dashboard, or
          clear every order to start fresh.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Button variant="dark" onClick={handleSample}>
            Load sample orders
          </Button>
          <Button variant="outline-dark" onClick={handleClear}>
            Clear all orders
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AdminOverview