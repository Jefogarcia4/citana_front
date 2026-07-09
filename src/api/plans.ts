import { api } from '@/lib/api'
import type { Plan } from '@/types'

export const plansApi = {
  list: () => api.get<Plan[]>('/plans').then((r) => r.data),
}
