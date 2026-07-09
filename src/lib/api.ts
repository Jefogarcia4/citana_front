import axios from 'axios'

const TOKEN_KEY = 'citas_token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'https://citanaapi.azurewebsites.net/api',
  headers: { 'Content-Type': 'application/json' },
})

// Adjunta el token JWT en cada petición.
api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Si el token caducó o es inválido, se limpia la sesión.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStorage.clear()
    }
    return Promise.reject(error)
  },
)

interface ApiErrorPayload {
  title?: string
  errors?: Record<string, string[]>
}

/** Extrae un mensaje legible desde una respuesta de error de la API. */
export function getErrorMessage(error: unknown, fallback = 'Ocurrió un error inesperado.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorPayload | undefined
    if (data?.errors) {
      const first = Object.values(data.errors)[0]
      if (first?.length) return first[0]
    }
    if (data?.title) return data.title
    if (error.message) return error.message
  }
  return fallback
}
