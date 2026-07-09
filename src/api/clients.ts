import { api } from '@/lib/api'
import type { Client, PagedResult } from '@/types'

export interface ClientPayload {
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  notes?: string | null
}

export const clientsApi = {
  list: (params?: { search?: string; page?: number; pageSize?: number }) =>
    api.get<PagedResult<Client>>('/clients', { params }).then((r) => r.data),

  get: (id: number) => api.get<Client>(`/clients/${id}`).then((r) => r.data),

  create: (payload: ClientPayload) =>
    api.post<Client>('/clients', payload).then((r) => r.data),

  update: (id: number, payload: ClientPayload) =>
    api.put<Client>(`/clients/${id}`, payload).then((r) => r.data),

  remove: (id: number) => api.delete(`/clients/${id}`).then((r) => r.data),
}
