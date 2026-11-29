import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useLoad } from '../../hooks/useLoad'
import { changeUserRole, fetchUsers } from '../../utils/adminApi'
import { formatDate } from '../../utils/formatDate'

function AdminAdmins() {
  const { user: me } = useAuth()
  const { data: users, error, loading, reload } = useLoad(fetchUsers)
  const [message, setMessage] = useState('')

  const change = async (id: string, name: string, role: 'customer' | 'admin') => {
    try {
      await changeUserRole(id, role)
      setMessage(
        role === 'admin' ? `${name} is now an admin.` : `${name} is no longer an admin.`,
      )
    } catch (problem) {
      setMessage(problem instanceof Error ? problem.message : 'Could not change that.')
    }

    reload()
  }

  return (
    <div>
      <h2 className="font-display text-2xl">Admins and accounts</h2>
      <p className="mt-2 max-w-xl text-sm text-ink/70">
        Everyone with an account. To add an admin, ask them to register on the
        site first, then press "Make admin" next to their name.
      </p>

      <p role="status" className="mt-4 min-h-6 text-sm text-ink/80">
        {message}
      </p>

      {loading && <p className="text-sm text-ink/70">Loading accounts...</p>}

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {users && (
        <ul className="mt-4 divide-y divide-champagne border-y border-champagne">
          {users.map((person) => {
            const isYou = person.id === me?.id

            return (
              <li
                key={person.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-medium">
                    {person.name}
                    {isYou && <span className="ml-2 text-xs text-ink/60">(you)</span>}
                  </p>
                  <p className="mt-1 text-sm text-ink/70">
                    {person.email} · {person.role === 'admin' ? 'Admin' : 'Customer'} ·
                    joined {formatDate(person.createdAt)}
                  </p>
                </div>

                {isYou ? (
                  <span className="text-xs uppercase tracking-[0.2em] text-ink/50">
                    Cannot change yourself
                  </span>
                ) : person.role === 'admin' ? (
                  <button
                    type="button"
                    onClick={() => change(person.id, person.name, 'customer')}
                    aria-label={`Remove admin access for ${person.name}`}
                    className="text-xs uppercase tracking-[0.2em] text-red-700 underline underline-offset-4 hover:text-red-900"
                  >
                    Remove admin
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => change(person.id, person.name, 'admin')}
                    aria-label={`Make ${person.name} an admin`}
                    className="text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-ink"
                  >
                    Make admin
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default AdminAdmins