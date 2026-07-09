import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarCheck, CalendarClock, Clock, Scissors, Store, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { publicApi } from '@/api/public'
import { getErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate, formatTime } from '@/lib/utils'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { StatusBadge, PaymentBadge } from '@/components/StatusBadge'

export function ManageAppointmentPage() {
  const { token = '' } = useParams()
  const queryClient = useQueryClient()

  const { data: appt, isLoading, isError } = useQuery({
    queryKey: ['public-appointment', token],
    queryFn: () => publicApi.appointment(token),
    retry: false,
  })

  const cancelMutation = useMutation({
    mutationFn: () => publicApi.cancelAppointment(token),
    onSuccess: () => {
      toast.success('Cita cancelada.')
      queryClient.invalidateQueries({ queryKey: ['public-appointment', token] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  return (
    <div className="flex min-h-full items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white">
            <CalendarCheck className="h-6 w-6" />
          </span>
          <span className="text-xl font-bold text-slate-900">Citas Online</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          {isLoading ? (
            <PageLoader />
          ) : isError || !appt ? (
            <EmptyState
              icon={<CalendarClock className="h-8 w-8" />}
              title="Cita no encontrada"
              description="El enlace no es válido o la cita ya no existe."
            />
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-slate-900">Tu cita</h1>
                <StatusBadge status={appt.status} />
              </div>

              <div className="mt-5 space-y-2.5 rounded-xl bg-slate-50 p-4 text-sm">
                <Row icon={Store} text={appt.businessName} />
                <Row icon={Scissors} text={`${appt.service.name} · ${appt.service.durationMinutes} min`} />
                <Row icon={CalendarClock} text={formatDate(appt.startTime, "EEEE d 'de' MMMM 'de' yyyy")} />
                <Row icon={Clock} text={`${formatTime(appt.startTime)} – ${formatTime(appt.endTime)}`} />
                <Row icon={User} text={appt.staff.fullName} />
                <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                  <span className="text-slate-500">Total</span>
                  <span className="flex items-center gap-2 font-bold text-slate-900">
                    {formatCurrency(appt.price, appt.currency)}
                    <PaymentBadge status={appt.paymentStatus} />
                  </span>
                </div>
              </div>

              {appt.status === 'Cancelled' ? (
                <p className="mt-6 rounded-lg bg-rose-50 px-4 py-3 text-center text-sm font-medium text-rose-700">
                  Esta cita fue cancelada.
                </p>
              ) : appt.status === 'Completed' || appt.status === 'NoShow' ? (
                <p className="mt-6 text-center text-sm text-slate-500">Esta cita ya no se puede modificar.</p>
              ) : (
                <div className="mt-6 space-y-3">
                  <Button
                    variant="danger"
                    className="w-full"
                    loading={cancelMutation.isPending}
                    onClick={() => {
                      if (confirm('¿Seguro que deseas cancelar tu cita?')) cancelMutation.mutate()
                    }}
                  >
                    Cancelar mi cita
                  </Button>
                </div>
              )}

              <p className="mt-6 text-center text-sm text-slate-400">
                Guarda este enlace para consultar tu cita cuando quieras.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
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
