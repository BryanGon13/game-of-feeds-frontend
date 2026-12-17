import { z } from 'zod'
import { trackRequest } from '@/lib/serverWake'

/**
 * The one place the app talks to the Django API.
 * - Sends cookies with every request (that's how login works)
 * - If the login has expired (401), gets a fresh one and retries once
 * - Checks every response against a Zod schema
 * - Turns error responses into an ApiError with the server's message
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/'
const REFRESH_PATH = 'dj-rest-auth/token/refresh/'

type QueryValue = string | number | boolean | null | undefined

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** A plain object is sent as JSON; FormData is sent as-is (for image uploads) */
  body?: unknown
  /** Added to the URL as ?key=value; empty values are skipped */
  query?: Record<string, QueryValue>
  signal?: AbortSignal
  /** Set to false for requests that must not trigger a token refresh */
  retryOnUnauthorized?: boolean
  /** Called with 0–1 while a FormData body uploads (fetch can't report this, so XHR is used) */
  onUploadProgress?: (fraction: number) => void
}

/** The server answered with an error status (400, 401, 404, 500…) */
export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(status: number, data: unknown) {
    super(ApiError.messageFrom(status, data))
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }

  /** Field errors from Django, e.g. { username: ['A user with that username already exists.'] } */
  get fieldErrors(): Record<string, string[]> {
    if (!this.data || typeof this.data !== 'object' || Array.isArray(this.data)) return {}
    const errors: Record<string, string[]> = {}
    for (const [field, value] of Object.entries(this.data)) {
      if (Array.isArray(value)) errors[field] = value.map(String)
      else if (typeof value === 'string') errors[field] = [value]
    }
    return errors
  }

  private static messageFrom(status: number, data: unknown): string {
    if (data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string') {
      return data.detail
    }
    return `Request failed with status ${status}`
  }
}

/** The server answered, but the data didn't match what we expected */
export class ApiValidationError extends Error {
  readonly issues: z.core.$ZodIssue[]

  constructor(path: string, error: z.ZodError) {
    super(`Unexpected response from ${path}:\n${z.prettifyError(error)}`)
    this.name = 'ApiValidationError'
    this.issues = error.issues
  }
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = `${BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
  }
  const search = params.toString()
  return search ? `${url}?${search}` : url
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

// If several requests get a 401 at the same time, they all wait for one refresh
let refreshInFlight: Promise<boolean> | null = null

export function refreshSession(): Promise<boolean> {
  refreshInFlight ??= fetch(buildUrl(REFRESH_PATH), { method: 'POST', credentials: 'include' })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null
    })
  return refreshInFlight
}

/** Same as fetch, but reports upload progress. Only used for image uploads. */
function sendWithProgress(
  url: string,
  method: string,
  body: FormData,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(method, url)
    xhr.withCredentials = true
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    })
    xhr.addEventListener('load', () => {
      onProgress(1)
      const noBody = xhr.status === 204 || xhr.status === 205
      resolve(
        new Response(noBody ? null : xhr.responseText, {
          status: xhr.status,
          headers: { 'Content-Type': xhr.getResponseHeader('Content-Type') ?? 'application/json' },
        }),
      )
    })
    xhr.addEventListener('error', () => reject(new TypeError('Network request failed')))
    xhr.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    signal?.addEventListener('abort', () => xhr.abort())
    xhr.send(body)
  })
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const { method = 'GET', body, query, signal, onUploadProgress } = options
  const isFormData = body instanceof FormData
  const response =
    isFormData && onUploadProgress
      ? await sendWithProgress(buildUrl(path, query), method, body, onUploadProgress, signal)
      : await fetch(buildUrl(path, query), {
          method,
          credentials: 'include',
          signal,
          headers:
            body !== undefined && !isFormData ? { 'Content-Type': 'application/json' } : undefined,
          body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
        })

  const canRetry = options.retryOnUnauthorized !== false && path !== REFRESH_PATH
  if (response.status === 401 && canRetry && (await refreshSession())) {
    return send(path, { ...options, retryOnUnauthorized: false })
  }
  return response
}

/** Request that returns data, checked against `schema` */
export async function apiFetch<S extends z.ZodType>(
  path: string,
  options: RequestOptions & { schema: S },
): Promise<z.infer<S>>
/** Request where we don't need the response (e.g. DELETE) */
export async function apiFetch(path: string, options?: RequestOptions): Promise<void>
export async function apiFetch(
  path: string,
  options: RequestOptions & { schema?: z.ZodType } = {},
): Promise<unknown> {
  // Uploads are slow because of their size, not because the server is asleep
  const finish = options.onUploadProgress ? () => {} : trackRequest()
  let response: Response
  try {
    response = await send(path, options)
  } finally {
    finish()
  }
  const data = await readBody(response)

  if (!response.ok) throw new ApiError(response.status, data)
  if (!options.schema) return undefined

  const result = options.schema.safeParse(data)
  if (!result.success) throw new ApiValidationError(path, result.error)
  return result.data
}
