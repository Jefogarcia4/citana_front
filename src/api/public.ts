import { api } from '@/lib/api'
import type { Appointment, BusinessPublic, Service, StaffAvailability, StaffMember } from '@/types'
import type { BookPayload } from '@/api/appointments'

/** Endpoints públicos de reserva, identificados por el PublicId (UUID) de la empresa. */
export const publicApi = {
  business: (publicId: string) =>
    api.get<BusinessPublic>(`/public/businesses/${publicId}`).then((r) => r.data),

  services: (publicId: string) =>
    api.get<Service[]>(`/public/businesses/${publicId}/services`).then((r) => r.data),

  staff: (publicId: string, serviceId?: number) =>
    api.get<StaffMember[]>(`/public/businesses/${publicId}/staff`, { params: { serviceId } }).then((r) => r.data),

  availability: (publicId: string, params: { serviceId: number; date: string; staffId?: number }) =>
    api
      .get<StaffAvailability[]>(`/public/businesses/${publicId}/availability`, { params })
      .then((r) => r.data),

  book: (publicId: string, payload: BookPayload) =>
    api.post<Appointment>(`/public/businesses/${publicId}/appointments`, payload).then((r) => r.data),

  // Gestión por token público (invitado, sin cuenta).
  appointment: (token: string) =>
    api.get<Appointment>(`/public/appointments/${token}`).then((r) => r.data),

  cancelAppointment: (token: string) =>
    api.post<Appointment>(`/public/appointments/${token}/cancel`).then((r) => r.data),
}
