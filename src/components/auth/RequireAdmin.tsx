import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Container from '../ui/Container'
import { useAuth } from '../../hooks/useAuth'

type RequireAdminProps = {
  children: ReactNode
}

// Keeps everyone except admins out. The server enforces this too: this only
// decides what the visitor sees.
function RequireAdmin({ children }: RequireAdminProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (user.role !== 'admin') {
    return (
      <section className="min-h-screen bg-cream pb-24 pt-40">
        <Container className="text-center">
          <h1 className="text-4xl">Admins only</h1>
          <p className="mx-auto mt-4 max-w-md text-ink/70">
            This area is for the shop's team. Your account doesn't have access.
          </p>
          <Link
            to="/"
            className="mt-10 inline-block underline underline-offset-4 hover:text-ink"
          >
            Back to the homepage
          </Link>
        </Container>
      </section>
    )
  }

  return <>{children}</>
}

export default RequireAdmin