// One place that knows how to talk to the backend.
// Every page will use this instead of calling fetch() itself.

export class ApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(message: string, status: number, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

type RequestOptions = {
  method?: string
  body?: unknown
}

// The backend URL is supplied through the Vite environment variable.
const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export async function api<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      method: options.method ?? 'GET',
      headers:
        options.body !== undefined
          ? { 'Content-Type': 'application/json' }
          : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      credentials: 'include',
    })
  } catch {
    throw new ApiError(
      'Could not reach the server. Please check your connection and try again.',
      0,
    )
  }

  if (response.status === 204) return undefined as T

  let data: unknown = null

  try {
    data = await response.json()
  } catch {
    // The answer had no JSON body.
  }

  if (!response.ok) {
    const problem = (data ?? {}) as {
      error?: string
      fields?: Record<string, string>
    }

    throw new ApiError(
      problem.error ?? 'Something went wrong. Please try again.',
      response.status,
      problem.fields,
    )
  }

  return data as T
}