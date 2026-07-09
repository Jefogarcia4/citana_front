import { Badge } from '@/components/ui/Badge'
import {
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from '@/lib/constants'
import type { AppointmentStatus, PaymentStatus } from '@/types'

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <Badge className={APPOINTMENT_STATUS_STYLES[status]}>{APPOINTMENT_STATUS_LABELS[status]}</Badge>
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return <Badge className={PAYMENT_STATUS_STYLES[status]}>{PAYMENT_STATUS_LABELS[status]}</Badge>
}
