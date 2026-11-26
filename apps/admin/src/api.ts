export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export const isSignedOut = (err: unknown) => err instanceof ApiError && err.status === 401
export const messageOf = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong.')

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  json?: unknown
  form?: FormData
}

export async function api<T = unknown>(path: string, { method = 'GET', json, form }: Options = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/admin${path}`, {
      method,
      headers: json ? { 'Content-Type': 'application/json' } : undefined,
      body: json ? JSON.stringify(json) : form,
    })
  } catch {
    throw new Error('Cannot reach the server.')
  }
  if (res.status === 204) return null as T
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(data?.error ?? 'Cannot reach the server.', res.status)
  return data as T
}
