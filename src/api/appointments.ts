import { api } from '@/lib/api'
import type { Appointment, AppointmentStatus, PagedResult, PaymentStatus } from '@/types'

export interface BookPayload {
  serviceId: number
  staffMemberId: number
  startTime: string
  clientFirstName: string
  clientLastName: string
  clientEmail: string
  clientPhone?: string
  notes?: string
}

export interface AdminCreatePayload {
  clientId: number
  serviceId: number
  staffMemberId: number
  startTime: string
  notes?: string
}

export interface AppointmentFilters {
  from?: string
  to?: string
  status?: AppointmentStatus
  staffId?: number
  clientId?: number
  search?: string
  page?: number
  pageSize?: number
}

export const appointmentsApi = {
  adminCreate: (payload: AdminCreatePayload) =>
    api.post<Appointment>('/appointments/admin', payload).then((r) => r.data),

  list: (filters?: AppointmentFilters) =>
    api.get<PagedResult<Appointment>>('/appointments', { params: filters }).then((r) => r.data),

  calendar: (params: { from: string; to: string; staffId?: number }) =>
    api.get<Appointment[]>('/appointments/calendar', { params }).then((r) => r.data),

  mine: () => api.get<Appointment[]>('/appointments/mine').then((r) => r.data),

  get: (id: number) => api.get<Appointment>(`/appointments/${id}`).then((r) => r.data),

  updateStatus: (id: number, status: AppointmentStatus) =>
    api.patch<Appointment>(`/appointments/${id}/status`, { status }).then((r) => r.data),

  updatePayment: (id: number, paymentStatus: PaymentStatus, amountPaid: number) =>
    api
      .patch<Appointment>(`/appointments/${id}/payment`, { paymentStatus, amountPaid })
      .then((r) => r.data),

  updatePrice: (id: number, price: number) =>
    api.patch<Appointment>(`/appointments/${id}/price`, { price }).then((r) => r.data),

  reschedule: (id: number, staffMemberId: number, startTime: string) =>
    api
      .patch<Appointment>(`/appointments/${id}/reschedule`, { staffMemberId, startTime })
      .then((r) => r.data),

  cancel: (id: number) =>
    api.post<Appointment>(`/appointments/${id}/cancel`).then((r) => r.data),
}
