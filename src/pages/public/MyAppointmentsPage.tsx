import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { CalendarClock, Clock, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { appointmentsApi } from '@/api/appointments'
import type { Appointment } from '@/types'
import { getErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate, formatTime } from '@/lib/utils'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { StatusBadge, PaymentBadge } from '@/components/StatusBadge'

export function MyAppointmentsPage() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['my-appointments'], queryFn: () => appointmentsApi.mine() })

  const cancelMutation = useMutation({
    mutationFn: (id: number) => appointmentsApi.cancel(id),
    onSuccess: () => {
      toast.success('Cita cancelada.')
      queryClient.invalidateQueries({ queryKey: ['my-appointments'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  if (isLoading) return <PageLoader />

  const appointments = data ?? []
  const now = new Date()
  const upcoming = appointments.filter(
    (a) => new Date(a.startTime) >= now && (a.status === 'Pending' || a.status === 'Confirmed'),
  )
  const past = appointments.filter((a) => !upcoming.includes(a))

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900">Mis citas</h1>
      <p className="mt-1 text-slate-500">Consulta y gestiona tus reservas.</p>

      {appointments.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<CalendarClock className="h-8 w-8" />}
            title="Aún no tienes citas"
            description="Reserva tu primera cita en unos segundos."
            action={
              <Link to="/">
                <Button>Reservar cita</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Próximas</h2>
              <div className="space-y-3">
                {upcoming.map((a) => (
                  <AppointmentCard
                    key={a.id}
                    appointment={a}
                    onCancel={() => cancelMutation.mutate(a.id)}
                    cancelling={cancelMutation.isPending}
                  />
                ))}
              </div>
            </section>
          )}

          {past.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Historial</h2>
              <div className="space-y-3">
                {past.map((a) => (
                  <AppointmentCard key={a.id} appointment={a} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

function AppointmentCard({
  appointment,
  onCancel,
  cancelling,
}: {
  appointment: Appointment
  onCancel?: () => void
  cancelling?: boolean
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-slate-900">{appointment.service.name}</h3>
            <StatusBadge status={appointment.status} />
            <PaymentBadge status={appointment.paymentStatus} />
          </div>
          <p className="mt-0.5 text-xs font-medium text-brand-600">{appointment.businessName}</p>
          <div className="mt-2 space-y-1 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-slate-400" />
              {formatDate(appointment.startTime, "EEEE d 'de' MMMM 'de' yyyy")}
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
            </p>
            <p className="flex items-center gap-2">
              <User className="h-4 w-4 text-slate-400" />
              {appointment.staff.fullName}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-slate-900">{formatCurrency(appointment.price, appointment.currency)}</p>
          {onCancel && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 text-rose-600 hover:bg-rose-50"
              onClick={onCancel}
              loading={cancelling}
            >
              Cancelar
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
