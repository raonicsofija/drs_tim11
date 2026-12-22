import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

const TOKEN_KEY = 'accessToken'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const api = axios.create({ baseURL: `${API_URL}/api` })

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Ako token vise ne vazi (istekao, opozvan, nalog obrisan), odjavi korisnika.
api.interceptors.response.use(undefined, (error) => {
  const url: string = error.config?.url ?? ''
  if (error.response?.status === 401 && tokenStorage.get() && !url.startsWith('/auth/login')) {
    tokenStorage.clear()
    window.location.assign('/login')
  }
  return Promise.reject(error)
})

/** Izvlaci poruku greske iz odgovora Engine-a. */
export function errorMessage(err: unknown, fallback = 'Doslo je do greske.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data
    if (data?.errors) {
      const first = Object.values(data.errors as Record<string, string[] | string>)[0]
      return `${data.message} ${Array.isArray(first) ? first[0] : first}`
    }
    return data?.message ?? fallback
  }
  return fallback
}

/** Slike otpremljene na Engine imaju relativnu putanju (/uploads/...). */
export function imageSrc(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  return url.startsWith('/uploads/') ? `${API_URL}${url}` : url
}
