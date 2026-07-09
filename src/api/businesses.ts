import { api } from '@/lib/api'
import type { Business } from '@/types'

export interface UpdateBusinessPayload {
  name: string
  currency: string
}

export const businessesApi = {
  /** Empresa del usuario autenticado (incluye el PublicId/slug para el link de reservas). */
  current: () => api.get<Business>('/businesses/current').then((r) => r.data),

  update: (payload: UpdateBusinessPayload) =>
    api.patch<Business>('/businesses/current', payload).then((r) => r.data),
}
