const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

const TOKEN_KEY = 'agripulse_access_token'
const REFRESH_KEY = 'agripulse_refresh_token'
const USER_KEY = 'agripulse_user'

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY)
}

export function setTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_KEY, refreshToken)
}

export function clearTokens(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
}

export function getStoredUser<T>(): T | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function setStoredUser<T>(user: T): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function isAuthenticated(): boolean {
  return Boolean(getAccessToken())
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>
}

class ApiClient {
  private baseUrl: string
  private isRefreshing = false
  private refreshQueue: Array<(token: string) => void> = []

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private buildUrl(path: string, params?: RequestOptions['params']): string {
    const url = new URL(`${this.baseUrl}${path}`, window.location.origin)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          url.searchParams.set(key, String(value))
        }
      })
    }
    return url.toString()
  }

  private async refreshAccessToken(): Promise<string | null> {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return null

    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })

      if (!response.ok) {
        clearTokens()
        return null
      }

      const data = await response.json()
      setTokens(data.data.access_token, data.data.refresh_token)
      return data.data.access_token as string
    } catch {
      clearTokens()
      return null
    }
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { params, headers: customHeaders, ...rest } = options
    const url = this.buildUrl(path, params)

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(customHeaders as Record<string, string>),
    }

    const token = getAccessToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    let response = await fetch(url, { ...rest, headers })

    if (response.status === 401 && token) {
      if (!this.isRefreshing) {
        this.isRefreshing = true
        const newToken = await this.refreshAccessToken()
        this.isRefreshing = false

        if (newToken) {
          this.refreshQueue.forEach((cb) => cb(newToken))
          this.refreshQueue = []
          headers.Authorization = `Bearer ${newToken}`
          response = await fetch(url, { ...rest, headers })
        } else {
          window.location.href = '/login'
          throw new Error('Session expired')
        }
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: { message: response.statusText, code: 'UNKNOWN_ERROR', details: [] },
      }))
      throw new Error(error.error?.message ?? 'Request failed')
    }

    if (response.status === 204) {
      return undefined as T
    }

    const json = await response.json()
    return json.data !== undefined ? (json.data as T) : (json as T)
  }

  get<T>(path: string, params?: RequestOptions['params']): Promise<T> {
    return this.request<T>(path, { method: 'GET', params })
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'DELETE' })
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
