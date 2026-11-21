import { NavLink, Outlet } from 'react-router-dom'
import Container from '../ui/Container'
import { useAuth } from '../../hooks/useAuth'

const adminLinks = [
  { label: 'Overview', to: '/admin', end: true },
  { label: 'Orders', to: '/admin/orders', end: false },
  { label: 'Customers', to: '/admin/customers', end: false },
  { label: 'Products', to: '/admin/products', end: false },
  { label: 'Admins', to: '/admin/admins', end: false },
]

const linkStyle = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap border px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors ${
    isActive
      ? 'border-noir bg-noir text-cream'
      : 'border-ink/30 text-ink/80 hover:border-ink hover:text-ink'
  }`

// The frame around every admin page: a heading, a side menu, and the page itself.
function AdminLayout() {
  const { user } = useAuth()

  return (
    <section className="min-h-screen bg-cream pb-24 pt-28 lg:pt-32">
      <Container>
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-champagne pb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-ink/60">Admin</p>
            <h1 className="mt-3 text-3xl leading-tight md:text-4xl">Dashboard</h1>
          </div>
          <p className="text-sm text-ink/70">Signed in as {user?.email}</p>
        </header>

        <div className="mt-8 grid gap-10 lg:grid-cols-[13rem_1fr]">
          <nav aria-label="Admin" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {adminLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkStyle}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* min-w-0 lets wide tables scroll inside this area instead of stretching the page */}
          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </Container>
    </section>
  )
}

export default AdminLayout