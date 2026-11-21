import { useState } from 'react'
import type { FormEvent } from 'react'
import FormField from '../../components/checkout/FormField'
import Button from '../../components/ui/Button'
import {
  addAdminEmail,
  getAllAdminEmails,
  isAdminEmail,
  isOwnerEmail,
  removeAdminEmail,
} from '../../config/admin'
import { useAuth } from '../../hooks/useAuth'
import { getAccountSummaries } from '../../utils/accounts'

const emailPattern = /^\S+@\S+\.\S+$/

function AdminAdmins() {
  const { user } = useAuth()

  // The lists live in the browser's storage, not in React. After a change,
  // this counter changes, which makes React draw the page again with fresh lists.
  const [, setVersion] = useState(0)
  const refresh = () => setVersion((current) => current + 1)

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const accounts = getAccountSummaries()
  const adminEmails = getAllAdminEmails()
  const customers = accounts.filter((account) => !isAdminEmail(account.email))

  const nameFor = (address: string) =>
    accounts.find((account) => account.email === address)?.name

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')

    const wanted = email.trim().toLowerCase()

    if (!emailPattern.test(wanted)) {
      setError('Please enter a valid email address.')
      document.getElementById('new-admin-email')?.focus()
      return
    }

    if (isAdminEmail(wanted)) {
      setError('That person is already an admin.')
      document.getElementById('new-admin-email')?.focus()
      return
    }

    if (!addAdminEmail(wanted)) {
      setError('Could not save. The browser storage may be full or blocked.')
      return
    }

    setError('')
    setEmail('')
    setMessage(
      accounts.some((account) => account.email === wanted)
        ? `${wanted} is now an admin.`
        : `${wanted} will be an admin as soon as they create an account with that email.`,
    )
    refresh()
  }

  const makeAdmin = (address: string) => {
    if (addAdminEmail(address)) {
      setMessage(`${address} is now an admin.`)
    } else {
      setMessage('Could not save that change.')
    }
    refresh()
  }

  const removeAdmin = (address: string) => {
    if (
      window.confirm(
        `Remove admin access for ${address}? They stay a customer and can still shop.`,
      )
    ) {
      setMessage(
        removeAdminEmail(address)
          ? `${address} is no longer an admin.`
          : 'Could not remove that admin.',
      )
      refresh()
    }
  }

  return (
    <div className="space-y-14">
      <div>
        <h2 className="font-display text-2xl">Admins</h2>
        <p className="mt-2 max-w-xl text-sm text-ink/70">
          Admins can open this dashboard. Add someone by email. If they
          already have an account here, they become an admin straight away.
          Otherwise they become one as soon as they register with that email.
        </p>

        <form onSubmit={handleAdd} noValidate className="mt-8 max-w-md">
          <FormField
            id="new-admin-email"
            label="Email of the new admin"
            type="email"
            value={email}
            onChange={(value) => {
              setEmail(value)
              setError('')
            }}
            error={error}
            autoComplete="off"
          />
          <Button type="submit" variant="dark">
            Add admin
          </Button>
        </form>

        <p role="status" className="mt-4 min-h-6 text-sm text-ink/80">
          {message}
        </p>
      </div>

      <div>
        <h3 className="font-display text-xl">Current admins</h3>

        <ul className="mt-6 divide-y divide-champagne border-y border-champagne">
          {adminEmails.map((address) => {
            const owner = isOwnerEmail(address)
            const isYou = user?.email.toLowerCase() === address
            const name = nameFor(address)

            return (
              <li
                key={address}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-medium">
                    {name ?? address}
                    {isYou && <span className="ml-2 text-xs text-ink/60">(you)</span>}
                  </p>
                  <p className="mt-1 text-sm text-ink/70">
                    {name ? `${address} · ` : 'No account yet · '}
                    {owner ? 'Main admin' : 'Admin'}
                  </p>
                </div>

                {owner || isYou ? (
                  <span className="text-xs uppercase tracking-[0.2em] text-ink/50">
                    {owner ? 'Cannot be removed' : 'Cannot remove yourself'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => removeAdmin(address)}
                    aria-label={`Remove admin access for ${address}`}
                    className="text-xs uppercase tracking-[0.2em] text-red-700 underline underline-offset-4 hover:text-red-900"
                  >
                    Remove
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <div>
        <h3 className="font-display text-xl">Make a customer an admin</h3>
        <p className="mt-2 text-sm text-ink/70">
          People who registered on this device and are not admins yet.
        </p>

        {customers.length === 0 ? (
          <p className="mt-6 border-y border-champagne py-10 text-center text-sm text-ink/70">
            No other accounts on this device yet.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-champagne border-y border-champagne">
            {customers.map((account) => (
              <li
                key={account.email}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-medium">{account.name}</p>
                  <p className="mt-1 text-sm text-ink/70">{account.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => makeAdmin(account.email)}
                  aria-label={`Make ${account.name} an admin`}
                  className="text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-ink"
                >
                  Make admin
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="rounded border border-ink/20 bg-ivory p-4 text-sm text-ink/80">
        <strong>Demo:</strong> admin rights are saved in this browser. On a real
        site, the server decides who is an admin.
      </p>
    </div>
  )
}

export default AdminAdmins