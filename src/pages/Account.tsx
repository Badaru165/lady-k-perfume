import { Link, useNavigate } from 'react-router-dom'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { useAuth } from '../hooks/useAuth'
import { useLoad } from '../hooks/useLoad'
import { formatDate } from '../utils/formatDate'
import { formatPrice } from '../utils/formatPrice'
import { fetchMyOrders } from '../utils/orders'

function Account() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { data: orders, error, loading } = useLoad(fetchMyOrders)

  // The route is protected, so this is only a safety net for TypeScript.
  if (!user) return null

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container className="max-w-3xl">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
              My account
            </p>
            <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
              Hello, {user.name.split(' ')[0]}
            </h1>
            <p className="mt-3 text-sm text-ink/70">{user.email}</p>
          </div>

          <div className="flex flex-wrap gap-4">
            {user.role === 'admin' && (
              <Button variant="dark" to="/admin">
                Admin dashboard
              </Button>
            )}
            <Button variant="outline-dark" onClick={handleLogout}>
              Sign out
            </Button>
          </div>
        </header>

        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl">Your orders</h2>
            <Link
              to="/track"
              className="text-xs uppercase tracking-[0.25em] underline underline-offset-4 hover:text-ink"
            >
              Track an order
            </Link>
          </div>

          {loading && (
            <p role="status" className="mt-8 text-sm text-ink/70">
              Loading your orders...
            </p>
          )}

          {error && (
            <p role="alert" className="mt-8 text-sm text-red-700">
              {error}
            </p>
          )}

          {orders && orders.length === 0 && (
            <div className="mt-10 border-y border-champagne py-12 text-center">
              <p className="text-ink/80">You haven't placed an order yet.</p>
              <Button variant="dark" to="/shop" className="mt-8">
                Explore the collection
              </Button>
            </div>
          )}

          {orders && orders.length > 0 && (
            <ul className="mt-8 divide-y divide-champagne border-y border-champagne">
              {orders.map((order) => {
                const bottles = order.items.reduce(
                  (total, line) => total + line.quantity,
                  0,
                )

                return (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-6"
                  >
                    <div>
                      <Link
                        to={`/order/${order.id}`}
                        state={{ order }}
                        className="font-medium underline underline-offset-4 hover:text-ink"
                      >
                        {order.id}
                      </Link>
                      <p className="mt-1 text-sm text-ink/70">
                        {formatDate(order.createdAt)} ·{' '}
                        {bottles === 1 ? '1 item' : `${bottles} items`}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <OrderStatusBadge status={order.status} />
                      <p className="font-display text-xl">{formatPrice(order.total)}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </Container>
    </section>
  )
}

export default Account