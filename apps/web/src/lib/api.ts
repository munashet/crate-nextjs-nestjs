import 'server-only'
import type { RecordInput, Summary, VinylRecord } from './records'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: { message?: string; errors?: Record<string, string> },
  ) {
    super(body.message ?? `The API answered ${status}.`)
  }
}

async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(
    `${process.env.API_URL ?? 'http://127.0.0.1:4000'}/api/records${path}`,
    {
      method,
      cache: 'no-store',
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10_000),
    },
  )
  const text = await response.text()
  const data = text ? JSON.parse(text) : undefined
  if (!response.ok) throw new ApiError(response.status, data ?? {})
  return data as T
}

export const api = {
  list: (query: Record<string, string>) =>
    call<{ items: VinylRecord[]; total: number }>(`?${new URLSearchParams(query)}`),
  summary: () => call<Summary>('/summary'),
  /** Null when there is no such record. */
  get: (id: string) =>
    call<VinylRecord>(`/${encodeURIComponent(id)}`).catch((error) => {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }),
  create: (input: RecordInput) => call<VinylRecord>('', 'POST', input),
  update: (id: string, input: RecordInput) =>
    call<VinylRecord>(`/${encodeURIComponent(id)}`, 'PATCH', input),
  remove: (id: string) => call<void>(`/${encodeURIComponent(id)}`, 'DELETE'),
  restore: (id: string) => call<VinylRecord>(`/${encodeURIComponent(id)}/restore`, 'POST'),
}
