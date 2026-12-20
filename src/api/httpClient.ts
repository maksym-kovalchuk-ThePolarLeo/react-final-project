import type * as DTO from '../domain/dtos'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: Record<string, string[]>

  constructor(status: number, body: DTO.ApiErrorResponse) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.code = body.code
    this.details = body.details
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

let mockRecoveryHandler: (() => Promise<unknown>) | null = null

export function registerMockWorkerRecovery(handler: () => Promise<unknown>) {
  mockRecoveryHandler = handler
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
  allowRecovery = true,
): Promise<T> {
  const { method = 'GET', body, signal } = options

  const response = await fetch(path, {
    method,
    signal,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    let errorBody: DTO.ApiErrorResponse = {
      code: 'HTTP_ERROR',
      message: `Request failed with status ${response.status}`,
    }

    try {
      errorBody = (await response.json()) as DTO.ApiErrorResponse
    } catch {
      /* empty */
    }

    throw new ApiError(response.status, errorBody)
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    if (allowRecovery && mockRecoveryHandler) {
      await mockRecoveryHandler()
      return request(path, options, false)
    }

    throw new ApiError(503, {
      code: 'MOCK_WORKER_INACTIVE',
      message: 'Mock API worker is not active for this tab. Please reload the page normally.',
    })
  }

  return (await response.json()) as T
}
