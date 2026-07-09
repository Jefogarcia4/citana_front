import { api } from '@/lib/api'
import type { AuthResponse, User } from '@/types'

export interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  password: string
  phone?: string
}

export interface RegisterBusinessPayload {
  establishmentName: string
  firstName: string
  lastName: string
  email: string
  password: string
  phone?: string
  currency: string
}

export interface LoginPayload {
  email: string
  password: string
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    api.post<AuthResponse>('/auth/register', payload).then((r) => r.data),

  registerBusiness: (payload: RegisterBusinessPayload) =>
    api.post<AuthResponse>('/auth/register-business', payload).then((r) => r.data),

  login: (payload: LoginPayload) =>
    api.post<AuthResponse>('/auth/login', payload).then((r) => r.data),

  me: () => api.get<User>('/auth/me').then((r) => r.data),
}
