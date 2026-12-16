import type { ApiFieldErrors, PaginatedResponse } from './types'

export const AUTH_TOKEN_STORAGE_KEY = 'levelup.auth.token.v1'

const DEFAULT_API_BASE_URL = 'http://localhost:8000/api'

export const API_BASE_URL = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

export function getStoredAuthToken(): string | null {
  try {
    const token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
    return token && token.trim().length > 0 ? token : null
  } catch {
    return null
  }
}

export function setStoredAuthToken(token: string): void {
  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token)
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}

export function clearStoredAuthToken(): void {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage failures gracefully.
  }
}

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: ApiFieldErrors

  constructor(
    message: string,
    status: number,
    fieldErrors: ApiFieldErrors = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

type UnauthorizedListener = () => void
let unauthorizedListener: UnauthorizedListener | null = null

export function setUnauthorizedListener(
  listener: UnauthorizedListener | null,
): () => void {
  unauthorizedListener = listener
  return () => {
    if (unauthorizedListener === listener) {
      unauthorizedListener = null
    }
  }
}

function parseDrfErrorPayload(
  payload: unknown,
  fallbackStatus: number,
): { message: string; fieldErrors: ApiFieldErrors } {
  if (typeof payload === 'string' && payload.trim()) {
    return { message: payload.trim(), fieldErrors: {} }
  }

  if (typeof payload !== 'object' || payload === null) {
    return {
      message: `Request failed with status ${fallbackStatus}.`,
      fieldErrors: {},
    }
  }

  const record = payload as Record<string, unknown>
  const fieldErrors: ApiFieldErrors = {}
  const messages: string[] = []

  if (typeof record.detail === 'string' && record.detail.trim()) {
    messages.push(record.detail.trim())
  }

  for (const [key, rawValue] of Object.entries(record)) {
    if (key === 'detail') continue

    if (Array.isArray(rawValue)) {
      const stringMessages = rawValue
        .map((item) => (typeof item === 'string' ? item : String(item)))
        .filter((item) => item.trim().length > 0)

      if (stringMessages.length > 0) {
        if (key !== 'non_field_errors') {
          fieldErrors[key] = stringMessages
        }
        messages.push(...stringMessages)
      }
    } else if (typeof rawValue === 'string' && rawValue.trim()) {
      fieldErrors[key] = [rawValue.trim()]
      messages.push(rawValue.trim())
    }
  }

  const message =
    messages[0] ?? `Request failed with status ${fallbackStatus}.`

  return { message, fieldErrors }
}

function buildUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl
  }
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${API_BASE_URL}${normalizedPath}`
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  skipAuth?: boolean
  skipUnauthorizedHandler?: boolean
}

export async function apiRequest<T>(
  pathOrUrl: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    body,
    headers: customHeaders,
    skipAuth = false,
    skipUnauthorizedHandler = false,
    ...restOptions
  } = options

  const headers = new Headers(customHeaders)
  headers.set('Accept', 'application/json')

  let serializedBody: BodyInit | undefined
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
    serializedBody = JSON.stringify(body)
  }

  if (!skipAuth) {
    const token = getStoredAuthToken()
    if (token) {
      headers.set('Authorization', `Token ${token}`)
    }
  }

  let response: Response
  try {
    response = await fetch(buildUrl(pathOrUrl), {
      ...restOptions,
      headers,
      body: serializedBody,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(
      'Unable to connect to the server. Make sure the backend is running.',
      0,
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type') ?? ''
  let parsedPayload: unknown = null
  if (contentType.includes('application/json')) {
    try {
      parsedPayload = await response.json()
    } catch {
      parsedPayload = null
    }
  } else {
    const text = await response.text().catch(() => '')
    parsedPayload = text || null
  }

  if (!response.ok) {
    if (response.status === 401 && !skipUnauthorizedHandler) {
      clearStoredAuthToken()
      unauthorizedListener?.()
    }

    const { message, fieldErrors } = parseDrfErrorPayload(
      parsedPayload,
      response.status,
    )
    throw new ApiError(message, response.status, fieldErrors)
  }

  return parsedPayload as T
}

function appendPageSizeParam(path: string, pageSize: number): string {
  if (/[?&]page_size=/.test(path)) {
    return path
  }
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}page_size=${pageSize}`
}

export async function fetchAllPages<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T[]> {
  const results: T[] = []
  let nextUrl: string | null = appendPageSizeParam(path, 200)
  let pageCount = 0
  const maxPages = 100

  while (nextUrl && pageCount < maxPages) {
    const page: PaginatedResponse<T> = await apiRequest<PaginatedResponse<T>>(
      nextUrl,
      { method: 'GET', signal },
    )
    results.push(...page.results)
    nextUrl = page.next
    pageCount += 1
  }

  return results
}
