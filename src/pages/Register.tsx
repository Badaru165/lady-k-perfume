import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import FormField from '../components/checkout/FormField'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { useAuth } from '../hooks/useAuth'
import { registerFieldOrder, validateRegister } from '../utils/authValidation'
import type { RegisterErrors, RegisterValues } from '../utils/authValidation'

const emptyValues: RegisterValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function Register() {
  const { user, register } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState<RegisterValues>(emptyValues)
  const [errors, setErrors] = useState<RegisterErrors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Already signed in? Nothing to do here.
  if (user && !submitting) {
    return <Navigate to="/account" replace />
  }

  const setField = (key: keyof RegisterValues, value: string) => {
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

    const found = validateRegister(values)
    setErrors(found)

    const firstKey = registerFieldOrder.find((key) => found[key])
    if (firstKey) {
      document.getElementById(`register-${firstKey}`)?.focus()
      return
    }

    setSubmitting(true)
    const result = await register(values.name, values.email, values.password)

    if (!result.ok) {
      setFormError(result.error)
      setSubmitting(false)
      return
    }

    navigate('/account', { replace: true })
  }

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 lg:pt-40">
      <Container className="max-w-md">
        <header className="text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
            Join LADY K
          </p>
          <h1 className="mt-4 text-4xl leading-tight">Create an account</h1>
        </header>

        <p className="mt-8 rounded border border-ink/20 bg-ivory p-4 text-sm text-ink/80">
          <strong>Demo accounts:</strong> they are saved only in this browser,
          not on a server. Please don't use a password you use anywhere else.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-10">
          <FormField
            id="register-name"
            label="Your name"
            value={values.name}
            onChange={(value) => setField('name', value)}
            error={errors.name}
            autoComplete="name"
          />
          <FormField
            id="register-email"
            label="Email"
            type="email"
            value={values.email}
            onChange={(value) => setField('email', value)}
            error={errors.email}
            autoComplete="email"
          />
          <FormField
            id="register-password"
            label="Password (at least 8 characters)"
            type="password"
            value={values.password}
            onChange={(value) => setField('password', value)}
            error={errors.password}
            autoComplete="new-password"
          />
          <FormField
            id="register-confirmPassword"
            label="Confirm password"
            type="password"
            value={values.confirmPassword}
            onChange={(value) => setField('confirmPassword', value)}
            error={errors.confirmPassword}
            autoComplete="new-password"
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
            {submitting ? 'Creating your account...' : 'Create account'}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-ink/70">
          Already have an account?{' '}
          <Link to="/login" className="underline underline-offset-4 hover:text-ink">
            Sign in
          </Link>
        </p>
      </Container>
    </section>
  )
}

export default Register