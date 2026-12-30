
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

const SESSION_KEY = 'amma-pantry-session'
const SESSION_EXPIRY_KEY = 'amma-pantry-session-expiry'

interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export interface AuthSession {
  token: string
  expires_at: string
}

export function setSessionToken(token: string, expiresAt?: string) {
  sessionStorage.setItem(SESSION_KEY, token)
  if (expiresAt) {
    sessionStorage.setItem(SESSION_EXPIRY_KEY, expiresAt)
  } else {
    sessionStorage.removeItem(SESSION_EXPIRY_KEY)
  }
}

export function getSessionToken(): string | null {
  return sessionStorage.getItem(SESSION_KEY)
}

export function clearSessionToken() {
  sessionStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_EXPIRY_KEY)
}

export function isSessionExpired(): boolean {
  const expiresAt = sessionStorage.getItem(SESSION_EXPIRY_KEY)
  return Boolean(expiresAt && new Date(expiresAt).getTime() <= Date.now())
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error('API URL is not configured.')
  }

  const token = getSessionToken()
  const headers = new Headers(options.headers)

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  let result: ApiResponse<T>

  try {
    result = await response.json() as ApiResponse<T>
  } catch {
    throw new ApiError(`Invalid API response (${response.status})`, response.status)
  }

  if (!response.ok || !result.success) {
    if (response.status === 401) {
      clearSessionToken()
      window.dispatchEvent(new CustomEvent('amma-pantry-session-expired'))
    }

    throw new ApiError(
      result.message ?? `API request failed (${response.status})`,
      response.status
    )
  }

  return result.data
}

export async function loginWithPin(pin: string): Promise<AuthSession> {
  const session = await apiRequest<AuthSession>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ pin }),
    }
  )

  setSessionToken(session.token, session.expires_at)

  return session
}

export async function logoutSession(): Promise<void> {
  try {
    await apiRequest('/api/auth/logout', {
      method: 'POST',
    })
  } finally {
    clearSessionToken()
  }
}

export async function validateSession(): Promise<boolean> {
  if (!getSessionToken()) return false
  if (isSessionExpired()) {
    clearSessionToken()
    return false
  }

  try {
    await apiRequest('/api/categories')
    return true
  } catch {
    clearSessionToken()
    return false
  }
}
