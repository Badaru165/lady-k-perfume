import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/checkout/FormField'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { useAuth } from '../hooks/useAuth'
import type { User } from '../types/auth'
import { loginFieldOrder, validateLogin } from '../utils/authValidation'
import type { LoginErrors, LoginValues } from '../utils/authValidation'

// Where to go after signing in: admins to the dashboard, everyone else to the shop.
function homeFor(user: User): string {
  return user.role === 'admin' ? '/admin' : '/'
}

function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Where the visitor was trying to go before being sent here (if anywhere).
  const from = (location.state as { from?: string } | null)?.from

  const [values, setValues] = useState<LoginValues>({ email: '', password: '' })
  const [errors, setErrors] = useState<LoginErrors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Already signed in? Nothing to do here.
  if (user && !submitting) {
    return <Navigate to={from ?? homeFor(user)} replace />
  }

  const setField = (key: keyof LoginValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }))
    setFormError('')

    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const found = validateLogin(values)
    setErrors(found)

    const firstKey = loginFieldOrder.find((key) => found[key])
    if (firstKey) {
      document.getElementById(`login-${firstKey}`)?.focus()
      return
    }

    setSubmitting(true)
    const result = await login(values.email, values.password)

    if (!result.ok) {
      setFormError(result.error)
      setSubmitting(false)
      return
    }

    navigate(from ?? homeFor(result.user), { replace: true })
  }

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 lg:pt-40">
      <Container className="max-w-md">
        <header className="text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
            Welcome back
          </p>
          <h1 className="mt-4 text-4xl leading-tight">Sign in</h1>
        </header>

        <form onSubmit={handleSubmit} noValidate className="mt-10">
          <FormField
            id="login-email"
            label="Email"
            type="email"
            value={values.email}
            onChange={(value) => setField('email', value)}
            error={errors.email}
            autoComplete="email"
          />
          <FormField
            id="login-password"
            label="Password"
            type="password"
            value={values.password}
            onChange={(value) => setField('password', value)}
            error={errors.password}
            autoComplete="current-password"
          />

          <p role="alert" className="min-h-6 text-sm text-red-700">
            {formError}
          </p>

          <Button
            type="submit"
            variant="dark"
            disabled={submitting}
            className="mt-4 w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="mt-8 space-y-3 text-center text-sm text-ink/70">
          <p>
            New here?{' '}
            <Link to="/register" className="underline underline-offset-4 hover:text-ink">
              Create an account
            </Link>
          </p>
          <p>
            <Link to="/" className="underline underline-offset-4 hover:text-ink">
              Continue as a guest
            </Link>
          </p>
        </div>
      </Container>
    </section>
  )
}

export default Login