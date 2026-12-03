import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../../components/admin/StatCard'
import OrderStatusBadge from '../../components/orders/OrderStatusBadge'
import { useLoad } from '../../hooks/useLoad'
import type { OrderStatus } from '../../types/order'
import { fetchStats } from '../../utils/adminApi'
import {
  disablePushNotifications,
  enablePushNotifications,
  getPushNotificationStatus,
  isPushSupported,
} from '../../utils/pushNotifications'
import { formatDate } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { statusFlow, statusLabels } from '../../utils/orderStatus'
import { fetchAllOrders } from '../../utils/orders'

const allStatuses: OrderStatus[] = [...statusFlow, 'cancelled']

function AdminOverview() {
  const { data, error, loading } = useLoad(async () => {
    const [stats, orders] = await Promise.all([fetchStats(), fetchAllOrders()])
    return { stats, orders }
  })

  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [notificationLoading, setNotificationLoading] = useState(true)
  const [notificationMessage, setNotificationMessage] = useState('')
  const [notificationError, setNotificationError] = useState('')

  useEffect(() => {
    let active = true

    async function checkNotifications() {
      try {
        if (!isPushSupported()) return

        const enabled = await getPushNotificationStatus()

        if (active) {
          setNotificationsEnabled(enabled)
        }
      } catch {
        if (active) {
          setNotificationError('Could not check notification settings.')
        }
      } finally {
        if (active) {
          setNotificationLoading(false)
        }
      }
    }

    void checkNotifications()

    return () => {
      active = false
    }
  }, [])

  async function handleNotificationToggle() {
    setNotificationLoading(true)
    setNotificationMessage('')
    setNotificationError('')

    try {
      if (notificationsEnabled) {
        const message = await disablePushNotifications()
        setNotificationsEnabled(false)
        setNotificationMessage(message)
      } else {
        const message = await enablePushNotifications()
        setNotificationsEnabled(true)
        setNotificationMessage(message)
      }
    } catch (err) {
      setNotificationError(
        err instanceof Error
          ? err.message
          : 'Could not update notification settings.',
      )
    } finally {
      setNotificationLoading(false)
    }
  }

  if (loading) {
    return (
      <p role="status" className="text-sm text-ink/70">
        Loading the dashboard...
      </p>
    )
  }

  if (error || !data) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {error || 'Could not load the dashboard.'}
      </p>
    )
  }

  const { stats, orders } = data
  const recent = orders.slice(0, 5)

  const counts = allStatuses.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }))
  const biggest = Math.max(1, ...counts.map((item) => item.count))

  return (
    <div className="space-y-14">
      <section className="border border-champagne p-6 sm:p-8">
        <h2 className="font-display text-2xl">Order Notifications</h2>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/70">
          Receive an alert on this device whenever a customer places a new
          order.
        </p>

        {!isPushSupported() ? (
          <p className="mt-5 text-sm text-red-700">
            Push notifications are not supported in this browser.
          </p>
        ) : (
          <>
            <p className="mt-5 text-sm text-ink/80">
              Status:{' '}
              <span className="font-medium">
                {notificationLoading
                  ? 'Checking...'
                  : notificationsEnabled
                    ? 'Enabled on this device'
                    : 'Not enabled'}
              </span>
            </p>

            <button
              type="button"
              onClick={handleNotificationToggle}
              disabled={notificationLoading}
              className="mt-5 bg-noir px-6 py-3 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-ink/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {notificationLoading
                ? 'Please wait...'
                : notificationsEnabled
                  ? 'Disable Notifications'
                  : 'Enable Notifications'}
            </button>
          </>
        )}

        {notificationMessage && (
          <p role="status" className="mt-4 text-sm text-green-700">
            {notificationMessage}
          </p>
        )}

        {notificationError && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {notificationError}
          </p>
        )}
      </section>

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
            No orders yet. They appear here as soon as customers order.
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
                  <span className="font-display text-lg">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default AdminOverview