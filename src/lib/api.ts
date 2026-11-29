// One place that knows how to talk to the backend.
// Every page will use this instead of calling fetch() itself.

export class ApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(message: string, status: number, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields // for example { email: "Please enter a valid email." }
  }
}

type RequestOptions = {
  method?: string
  body?: unknown
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response

  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      headers:
        options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      credentials: 'same-origin', // sends the login cookie
    })
  } catch {
    throw new ApiError(
      'Could not reach the server. Please check your connection and try again.',
      0,
    )
  }

  // "204 No Content": the server succeeded and has nothing to send back.
  if (response.status === 204) return undefined as T

  let data: unknown = null

  try {
    data = await response.json()
  } catch {
    // The answer had no JSON body.
  }

  if (!response.ok) {
    const problem = (data ?? {}) as { error?: string; fields?: Record<string, string> }

    throw new ApiError(
      problem.error ?? 'Something went wrong. Please try again.',
      response.status,
      problem.fields,
    )
  }

  return data as T
}