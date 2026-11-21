// DEMO ONLY. Admin rights are decided in the browser here. A real site decides
// who is an admin on the SERVER, because a visitor can change anything in
// their own browser.

const STORAGE_KEY = 'ladyk-admin-emails'

// The MAIN admin(s). Write them in lowercase. Put YOUR email here.
// These can't be removed from the dashboard. Other admins are added
// from the dashboard (Admins page) and saved in the browser.
export const ADMIN_EMAILS: string[] = ['admin@example.com']

function clean(email: string): string {
  return email.trim().toLowerCase()
}

// The admins added from the dashboard.
export function getSavedAdminEmails(): string[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter((item): item is string => typeof item === 'string')
      .map(clean)
  } catch {
    return []
  }
}

// Main admins first, then the ones added from the dashboard. No duplicates.
export function getAllAdminEmails(): string[] {
  return [...new Set([...ADMIN_EMAILS.map(clean), ...getSavedAdminEmails()])]
}

export function isOwnerEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return ADMIN_EMAILS.map(clean).includes(clean(email))
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return getAllAdminEmails().includes(clean(email))
}

// Makes someone an admin. Returns false if the browser could not save it.
export function addAdminEmail(email: string): boolean {
  const wanted = clean(email)
  if (getAllAdminEmails().includes(wanted)) return true

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...getSavedAdminEmails(), wanted]),
    )
    return true
  } catch {
    return false
  }
}

// Removes an admin. The main admins can never be removed.
export function removeAdminEmail(email: string): boolean {
  const wanted = clean(email)
  if (isOwnerEmail(wanted)) return false

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(getSavedAdminEmails().filter((item) => item !== wanted)),
    )
    return true
  } catch {
    return false
  }
}