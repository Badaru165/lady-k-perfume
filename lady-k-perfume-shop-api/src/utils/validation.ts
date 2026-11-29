import type { ZodError } from 'zod'

// Turns Zod's list of problems into { fields: { email: "message" } },
// the same idea as the error messages next to each field in the frontend.
export function validationError(error: ZodError) {
  const fields: Record<string, string> = {}

  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!(key in fields)) fields[key] = issue.message
  }

  return { error: 'Please check the highlighted fields.', fields }
}