import { api } from '@/lib/api'
import type { Subscription } from '@/types'

export const subscriptionApi = {
  current: () => api.get<Subscription>('/subscription/current').then((r) => r.data),
}
