import { api } from '@/lib/api'
import type { DurationUnit, PriceType, Service } from '@/types'

export interface ServicePayload {
  name: string
  description?: string | null
  price: number
  priceMax?: number | null
  priceType: PriceType
  durationMinutes: number
  durationUnit: DurationUnit
  isActive?: boolean
}

export const servicesApi = {
  list: (includeInactive = false) =>
    api.get<Service[]>('/services', { params: { includeInactive } }).then((r) => r.data),

  get: (id: number) => api.get<Service>(`/services/${id}`).then((r) => r.data),

  create: (payload: ServicePayload) =>
    api.post<Service>('/services', payload).then((r) => r.data),

  update: (id: number, payload: ServicePayload) =>
    api.put<Service>(`/services/${id}`, payload).then((r) => r.data),

  remove: (id: number) => api.delete(`/services/${id}`).then((r) => r.data),
}
