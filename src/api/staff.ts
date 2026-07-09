import { api } from '@/lib/api'
import type { ScheduleBlockInput, ScheduleItem, StaffDetail, StaffMember, TimeOff } from '@/types'

export interface StaffPayload {
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  title?: string | null
  isActive?: boolean
  serviceIds?: number[]
}

export interface TimeOffPayload {
  startDateTime: string
  endDateTime: string
  reason?: string | null
}

export const staffApi = {
  list: (params?: { includeInactive?: boolean; serviceId?: number }) =>
    api.get<StaffMember[]>('/staff', { params }).then((r) => r.data),

  get: (id: number) => api.get<StaffDetail>(`/staff/${id}`).then((r) => r.data),

  create: (payload: StaffPayload) =>
    api.post<StaffDetail>('/staff', payload).then((r) => r.data),

  update: (id: number, payload: StaffPayload) =>
    api.put<StaffDetail>(`/staff/${id}`, payload).then((r) => r.data),

  remove: (id: number) => api.delete(`/staff/${id}`).then((r) => r.data),

  getSchedule: (id: number) =>
    api.get<ScheduleItem[]>(`/staff/${id}/schedule`).then((r) => r.data),

  setSchedule: (id: number, blocks: ScheduleBlockInput[]) =>
    api.put<ScheduleItem[]>(`/staff/${id}/schedule`, { blocks }).then((r) => r.data),

  getTimeOff: (id: number) =>
    api.get<TimeOff[]>(`/staff/${id}/timeoff`).then((r) => r.data),

  addTimeOff: (id: number, payload: TimeOffPayload) =>
    api.post<TimeOff>(`/staff/${id}/timeoff`, payload).then((r) => r.data),

  removeTimeOff: (id: number, timeOffId: number) =>
    api.delete(`/staff/${id}/timeoff/${timeOffId}`).then((r) => r.data),
}
