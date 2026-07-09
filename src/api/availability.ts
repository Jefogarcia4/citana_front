import { api } from '@/lib/api'
import type { StaffAvailability } from '@/types'

export const availabilityApi = {
  get: (params: { serviceId: number; date: string; staffId?: number }) =>
    api.get<StaffAvailability[]>('/availability', { params }).then((r) => r.data),
}
