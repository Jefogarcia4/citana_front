import type { AppointmentStatus, PaymentStatus } from '@/types'

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  Pending: 'Pendiente',
  Confirmed: 'Confirmada',
  Completed: 'Finalizada',
  Cancelled: 'Cancelada',
  NoShow: 'No asistió',
}

/** Clases Tailwind para el badge de estado. */
export const APPOINTMENT_STATUS_STYLES: Record<AppointmentStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 ring-amber-200',
  Confirmed: 'bg-blue-100 text-blue-800 ring-blue-200',
  Completed: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-700 ring-rose-200',
  NoShow: 'bg-slate-200 text-slate-700 ring-slate-300',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  Unpaid: 'Sin pagar',
  Deposit: 'Anticipo',
  Paid: 'Pagado',
}

export const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  Unpaid: 'bg-rose-100 text-rose-700 ring-rose-200',
  Deposit: 'bg-amber-100 text-amber-800 ring-amber-200',
  Paid: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
}

export const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'Pending',
  'Confirmed',
  'Completed',
  'Cancelled',
  'NoShow',
]

export const PAYMENT_STATUSES: PaymentStatus[] = ['Unpaid', 'Deposit', 'Paid']

/** Monedas soportadas (deben coincidir con SupportedCurrencies del backend). */
export const CURRENCIES: { code: string; label: string }[] = [
  { code: 'COP', label: 'Peso Colombiano (COP)' },
  { code: 'CLP', label: 'Peso Chileno (CLP)' },
]
