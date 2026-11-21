// Reads the names and emails of the accounts saved in this browser.
// (Passwords are never read: only the name and the email.)
const ACCOUNTS_KEY = 'ladyk-accounts'

export type AccountSummary = {
  name: string
  email: string
}

export function getAccountSummaries(): AccountSummary[] {
  try {
    const saved = localStorage.getItem(ACCOUNTS_KEY)
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []

    return parsed
      .flatMap((item) => {
        if (typeof item !== 'object' || item === null) return []
        const account = item as Record<string, unknown>

        return typeof account.name === 'string' && typeof account.email === 'string'
          ? [{ name: account.name, email: account.email.trim().toLowerCase() }]
          : []
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  } catch {
    return []
  }
}