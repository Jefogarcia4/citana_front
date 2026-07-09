import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Clock, Mail, Phone, Scissors, StickyNote, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { appointmentsApi } from '@/api/appointments'
import type { Appointment, AppointmentStatus, PaymentStatus } from '@/types'
import { getErrorMessage } from '@/lib/api'
import { APPOINTMENT_STATUS_LABELS, APPOINTMENT_STATUSES, PAYMENT_STATUS_LABELS, PAYMENT_STATUSES } from '@/lib/constants'
import { formatCurrency, formatDate, formatTime } from '@/lib/utils'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { StatusBadge, PaymentBadge } from '@/components/StatusBadge'

export function AppointmentDetailModal({
  appointment,
  onClose,
}: {
  appointment: Appointment | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [current, setCurrent] = useState<Appointment | null>(appointment)
  const [payStatus, setPayStatus] = useState<PaymentStatus>('Unpaid')
  const [payAmount, setPayAmount] = useState('0')
  const [price, setPrice] = useState('0')

  useEffect(() => {
    setCurrent(appointment)
    if (appointment) {
      setPayStatus(appointment.paymentStatus)
      setPayAmount(String(appointment.amountPaid))
      setPrice(String(appointment.price))
    }
  }, [appointment])

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['appointments'] })
    queryClient.invalidateQueries({ queryKey: ['appointments-calendar'] })
    queryClient.invalidateQueries({ queryKey: ['availability'] })
  }

  const statusMutation = useMutation({
    mutationFn: (value: AppointmentStatus) => appointmentsApi.updateStatus(current!.id, value),
    onSuccess: (dto) => {
      setCurrent(dto)
      toast.success('Estado actualizado.')
      invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const paymentMutation = useMutation({
    mutationFn: () => appointmentsApi.updatePayment(current!.id, payStatus, Number(payAmount) || 0),
    onSuccess: (dto) => {
      setCurrent(dto)
      setPayAmount(String(dto.amountPaid))
      toast.success('Pago actualizado.')
      invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const priceMutation = useMutation({
    mutationFn: () => appointmentsApi.updatePrice(current!.id, Number(price) || 0),
    onSuccess: (dto) => {
      setCurrent(dto)
      setPrice(String(dto.price))
      setPayAmount(String(dto.amountPaid))
      toast.success('Precio actualizado.')
      invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const a = current

  return (
    <Modal open={!!a} onClose={onClose} title="Detalle de la cita">
      {a && (
        <div className="space-y-5">
          {/* Encabezado */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">{a.service.name}</h3>
              <p className="text-sm text-slate-500">{a.service.durationMinutes} min</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={a.status} />
              <PaymentBadge status={a.paymentStatus} />
            </div>
          </div>

          {/* Datos */}
          <div className="space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
            <Row icon={CalendarDays} text={formatDate(a.startTime, "EEEE d 'de' MMMM 'de' yyyy")} />
            <Row icon={Clock} text={`${formatTime(a.startTime)} – ${formatTime(a.endTime)}`} />
            <Row icon={User} text={a.client.fullName} />
            <Row icon={Mail} text={a.client.email} />
            {a.client.phone && <Row icon={Phone} text={a.client.phone} />}
            <Row icon={Scissors} text={a.staff.fullName} />
            {a.notes && <Row icon={StickyNote} text={a.notes} />}
            <div className="flex items-center justify-between border-t border-slate-200 pt-2">
              <span className="text-slate-500">Total</span>
              <span className="font-bold text-slate-900">{formatCurrency(a.price, a.currency)}</span>
            </div>
          </div>

          {/* Precio de la cita (útil para servicios de precio variable) */}
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="mb-3 text-sm font-medium text-slate-700">Precio de la cita</p>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Input
                  label={`Precio (${a.currency})`}
                  type="number"
                  step="1"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
              <Button size="sm" variant="outline" onClick={() => priceMutation.mutate()} loading={priceMutation.isPending}>
                Guardar precio
              </Button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Ajusta el precio final si el servicio tiene precio variable.
            </p>
          </div>

          {/* Estado */}
          <Select
            label="Estado de la cita"
            value={a.status}
            disabled={statusMutation.isPending}
            onChange={(e) => statusMutation.mutate(e.target.value as AppointmentStatus)}
          >
            {APPOINTMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {APPOINTMENT_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>

          {/* Pago */}
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="mb-3 text-sm font-medium text-slate-700">Pago</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label="Estado de pago" value={payStatus} onChange={(e) => setPayStatus(e.target.value as PaymentStatus)}>
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {PAYMENT_STATUS_LABELS[s]}
                  </option>
                ))}
              </Select>
              {payStatus === 'Deposit' && (
                <Input
                  label="Monto abonado"
                  type="number"
                  step="1"
                  min="0"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                />
              )}
            </div>
            <div className="mt-3 flex justify-end">
              <Button size="sm" variant="outline" onClick={() => paymentMutation.mutate()} loading={paymentMutation.isPending}>
                Guardar pago
              </Button>
            </div>
          </div>

          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function Row({ icon: Icon, text }: { icon: typeof User; text: string }) {
  return (
    <div className="flex items-start gap-2 text-slate-700">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <span>{text}</span>
    </div>
  )
}
