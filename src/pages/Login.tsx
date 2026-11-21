import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/checkout/FormField'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { isAdminEmail } from '../config/admin'
import { useAuth } from '../hooks/useAuth'
import { getAccountSummaries } from '../utils/accounts'
import { loginFieldOrder, validateLogin } from '../utils/authValidation'
import type { LoginErrors, LoginValues } from '../utils/authValidation'

// Where to go after signing in: admins to the dashboard, everyone else to the shop.
function homeFor(email: string): string {
  return isAdminEmail(email) ? '/admin' : '/'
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

  // The accounts saved on this device, split into two groups for the drop-down.
  const accounts = getAccountSummaries()
  const adminAccounts = accounts.filter((account) => isAdminEmail(account.email))
  const customerAccounts = accounts.filter((account) => !isAdminEmail(account.email))

  const typedEmail = values.email.trim().toLowerCase()
  const pickedEmail = accounts.some((account) => account.email === typedEmail)
    ? typedEmail
    : ''

  // Already signed in? Nothing to do here.
  if (user && !submitting) {
    return <Navigate to={from ?? homeFor(user.email)} replace />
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

  // Choosing an account fills in the email. The password is still typed.
  const handlePick = (event: ChangeEvent<HTMLSelectElement>) => {
    const email = event.target.value
    if (!email) return

    setField('email', email)
    document.getElementById('login-password')?.focus()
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

    navigate(from ?? homeFor(result.user.email), { replace: true })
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

        <p className="mt-8 rounded border border-ink/20 bg-ivory p-4 text-sm text-ink/80">
          <strong>Demo accounts:</strong> they are saved only in this browser,
          not on a server. Please don't use a password you use anywhere else.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-10">
          {accounts.length > 0 && (
            <div className="mb-6">
              <label
                htmlFor="login-account"
                className="text-xs uppercase tracking-[0.3em] text-ink/60"
              >
                Choose an account
              </label>
              <select
                id="login-account"
                value={pickedEmail}
                onChange={handlePick}
                className="mt-1 w-full border-b border-ink/40 bg-transparent py-3 text-ink focus:border-ink focus:outline-none"
              >
                <option value="">Select an account on this device</option>

                {adminAccounts.length > 0 && (
                  <optgroup label="Admins">
                    {adminAccounts.map((account) => (
                      <option key={account.email} value={account.email}>
                        {account.name} ({account.email})
                      </option>
                    ))}
                  </optgroup>
                )}

                {customerAccounts.length > 0 && (
                  <optgroup label="Customers">
                    {customerAccounts.map((account) => (
                      <option key={account.email} value={account.email}>
                        {account.name} ({account.email})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <p className="mt-2 text-xs text-ink/60">
                Choosing an account fills in the email. You still enter the
                password.
              </p>
            </div>
          )}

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