// Tipos que reflejan los DTOs de la API (Citas.Application).

export type UserRole = 'Admin' | 'Staff' | 'Client'
export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'NoShow'
export type PaymentStatus = 'Unpaid' | 'Deposit' | 'Paid'

export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  role: UserRole
  businessId?: number | null
}

export interface Business {
  id: number
  publicId: string
  slug: string
  name: string
  currency: string
  isActive: boolean
  createdAt: string
}

export interface BusinessPublic {
  publicId: string
  slug: string
  name: string
  currency: string
}

export interface Plan {
  id: number
  name: string
  description?: string | null
  priceMonthly: number
  currency: string
  maxStaff?: number | null
  maxServices?: number | null
  features: string[]
  isFeatured: boolean
}

export type SubscriptionStatus = 'Trialing' | 'Active' | 'Expired' | 'Cancelled'

export interface Subscription {
  status: SubscriptionStatus
  isActive: boolean
  daysRemaining?: number | null
  trialEndsAt?: string | null
  currentPeriodEnd?: string | null
  planName?: string | null
}

export interface AuthResponse {
  token: string
  expiresAtUtc: string
  user: User
}

export type PriceType = 'Fixed' | 'Range'
export type DurationUnit = 'Minutes' | 'Hours'

export interface Service {
  id: number
  name: string
  description?: string | null
  price: number
  priceMax?: number | null
  priceType: PriceType
  durationMinutes: number
  durationUnit: DurationUnit
  isActive: boolean
}

export interface ScheduleItem {
  id: number
  dayOfWeek: number // 0 = Domingo ... 6 = Sábado
  startTime: string // "HH:mm"
  endTime: string // "HH:mm"
  isActive: boolean
}

export interface ScheduleBlockInput {
  dayOfWeek: number
  startTime: string
  endTime: string
}

export interface StaffMember {
  id: number
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  title?: string | null
  isActive: boolean
  serviceIds: number[]
}

export interface StaffDetail {
  id: number
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  title?: string | null
  isActive: boolean
  services: Service[]
  schedule: ScheduleItem[]
}

export interface TimeOff {
  id: number
  staffMemberId: number
  startDateTime: string
  endDateTime: string
  reason?: string | null
}

export interface Client {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  notes?: string | null
  hasAccount: boolean
  createdAt: string
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface AvailabilitySlot {
  start: string
  end: string
}

export interface StaffAvailability {
  staffMemberId: number
  staffName: string
  title?: string | null
  slots: AvailabilitySlot[]
}

export interface AppointmentClient {
  id: number
  fullName: string
  email: string
  phone?: string | null
}

export interface AppointmentStaff {
  id: number
  fullName: string
}

export interface AppointmentService {
  id: number
  name: string
  durationMinutes: number
}

export interface Appointment {
  id: number
  publicToken: string
  businessName: string
  currency: string
  client: AppointmentClient
  staff: AppointmentStaff
  service: AppointmentService
  startTime: string
  endTime: string
  status: AppointmentStatus
  paymentStatus: PaymentStatus
  price: number
  amountPaid: number
  notes?: string | null
  createdAt: string
}

export interface DashboardSummary {
  todayAppointments: number
  pendingAppointments: number
  upcomingAppointments: number
  monthRevenue: number
  totalClients: number
  activeServices: number
  activeStaff: number
  todaySchedule: Appointment[]
}
