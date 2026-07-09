import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDays } from 'date-fns'
import { Plus, LayoutList, CalendarRange } from 'lucide-react'
import toast from 'react-hot-toast'
import { appointmentsApi } from '@/api/appointments'
import type { AdminCreatePayload, AppointmentFilters } from '@/api/appointments'
import { servicesApi } from '@/api/services'
import { staffApi } from '@/api/staff'
import { clientsApi } from '@/api/clients'
import { availabilityApi } from '@/api/availability'
import type { Appointment, AppointmentStatus, PaymentStatus } from '@/types'
import { getErrorMessage } from '@/lib/api'
import { APPOINTMENT_STATUS_LABELS, APPOINTMENT_STATUSES, PAYMENT_STATUS_LABELS, PAYMENT_STATUSES } from '@/lib/constants'
import { cn, formatCurrency, formatServicePrice, formatDate, formatTime, toDateKey } from '@/lib/utils'
import { useBusinessCurrency } from '@/hooks/useBusinessCurrency'
import { PageHeader } from '@/components/admin/PageHeader'
import { AppointmentCalendar } from '@/components/admin/AppointmentCalendar'
import { AppointmentDetailModal } from '@/components/admin/AppointmentDetailModal'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { StatusBadge, PaymentBadge } from '@/components/StatusBadge'

export function AppointmentsPage() {
  const queryClient = useQueryClient()
  const [view, setView] = useState<'table' | 'calendar'>('calendar')
  const [day, setDay] = useState('')
  const [status, setStatus] = useState<AppointmentStatus | ''>('')
  const [staffId, setStaffId] = useState<number | ''>('')
  const [page, setPage] = useState(1)
  const [newOpen, setNewOpen] = useState(false)
  const [newInitial, setNewInitial] = useState<NewAppointmentInitial | undefined>(undefined)
  const [payingFor, setPayingFor] = useState<Appointment | null>(null)
  const [selected, setSelected] = useState<Appointment | null>(null)

  function openNew(initial?: NewAppointmentInitial) {
    setNewInitial(initial)
    setNewOpen(true)
  }

  const staffQuery = useQuery({ queryKey: ['staff'], queryFn: () => staffApi.list() })

  const filters: AppointmentFilters = useMemo(() => {
    const f: AppointmentFilters = { page, pageSize: 15 }
    if (day) {
      f.from = day
      f.to = toDateKey(addDays(new Date(day), 1))
    }
    if (status) f.status = status
    if (staffId) f.staffId = staffId
    return f
  }, [day, status, staffId, page])

  const { data, isLoading } = useQuery({
    queryKey: ['appointments', filters],
    queryFn: () => appointmentsApi.list(filters),
    enabled: view === 'table',
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, value }: { id: number; value: AppointmentStatus }) =>
      appointmentsApi.updateStatus(id, value),
    onSuccess: () => {
      toast.success('Estado actualizado.')
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['availability'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  return (
    <div>
      <PageHeader
        title="Citas"
        description="Consulta las reservas y actualiza su estado y pago."
        action={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5">
              <button
                onClick={() => setView('calendar')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors sm:px-3',
                  view === 'calendar' ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100',
                )}
              >
                <CalendarRange className="h-4 w-4" /> <span className="hidden sm:inline">Calendario</span>
              </button>
              <button
                onClick={() => setView('table')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors sm:px-3',
                  view === 'table' ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100',
                )}
              >
                <LayoutList className="h-4 w-4" /> <span className="hidden sm:inline">Tabla</span>
              </button>
            </div>
            <Button onClick={() => openNew()}>
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Nueva cita</span>
              <span className="sm:hidden">Nueva</span>
            </Button>
          </div>
        }
      />

      {/* Filtros */}
      <div className="mb-4 grid gap-3 sm:grid-cols-3 lg:max-w-3xl">
        {view === 'table' && (
          <Input
            label="Fecha"
            type="date"
            value={day}
            onChange={(e) => {
              setDay(e.target.value)
              setPage(1)
            }}
          />
        )}
        <Select
          label="Estado"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as AppointmentStatus | '')
            setPage(1)
          }}
        >
          <option value="">Todos</option>
          {APPOINTMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {APPOINTMENT_STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
        <Select
          label="Personal"
          value={staffId}
          onChange={(e) => {
            setStaffId(e.target.value ? Number(e.target.value) : '')
            setPage(1)
          }}
        >
          <option value="">Todos</option>
          {staffQuery.data?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.firstName} {m.lastName}
            </option>
          ))}
        </Select>
      </div>

      {view === 'calendar' ? (
        <AppointmentCalendar
          staffId={staffId || undefined}
          status={status}
          onSelect={setSelected}
          onCreate={(start) =>
            openNew({
              date: toDateKey(start),
              time: `${String(start.getHours()).padStart(2, '0')}:${String(start.getMinutes()).padStart(2, '0')}`,
              staffMemberId: staffId || undefined,
            })
          }
        />
      ) : isLoading ? (
        <PageLoader />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="Sin citas" description="No hay citas que coincidan con los filtros." />
      ) : (
        <>
          {/* Tarjetas (móvil) — tap para ver/editar el detalle */}
          <div className="space-y-3 md:hidden">
            {data.items.map((a) => (
              <button
                key={a.id}
                onClick={() => setSelected(a)}
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:bg-slate-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-900">{formatDate(a.startTime, 'd MMM yyyy')}</p>
                    <p className="text-xs text-slate-500">
                      {formatTime(a.startTime)} – {formatTime(a.endTime)}
                    </p>
                  </div>
                  <p className="font-semibold text-slate-900">{formatCurrency(a.price, a.currency)}</p>
                </div>
                <p className="mt-2 text-sm text-slate-800">{a.client.fullName}</p>
                <p className="text-xs text-slate-400">
                  {a.service.name} · {a.staff.fullName}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <StatusBadge status={a.status} />
                  <PaymentBadge status={a.paymentStatus} />
                </div>
              </button>
            ))}
          </div>

          {/* Tabla (escritorio) */}
          <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Fecha y hora</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Servicio</th>
                  <th className="px-4 py-3 font-medium">Personal</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Pago</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{formatDate(a.startTime, 'd MMM yyyy')}</div>
                      <div className="text-xs text-slate-500">
                        {formatTime(a.startTime)} – {formatTime(a.endTime)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-800">{a.client.fullName}</div>
                      <div className="text-xs text-slate-400">{a.client.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{a.service.name}</td>
                    <td className="px-4 py-3 text-slate-700">{a.staff.fullName}</td>
                    <td className="px-4 py-3">
                      <select
                        value={a.status}
                        onChange={(e) => statusMutation.mutate({ id: a.id, value: e.target.value as AppointmentStatus })}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                      >
                        {APPOINTMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {APPOINTMENT_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setPayingFor(a)} className="inline-flex" title="Actualizar pago">
                        <PaymentBadge status={a.paymentStatus} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">{formatCurrency(a.price, a.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
            <span>
              {data.totalCount} cita{data.totalCount === 1 ? '' : 's'}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={!data.hasPreviousPage} onClick={() => setPage((p) => p - 1)}>
                Anterior
              </Button>
              <span>
                Página {data.page} de {data.totalPages || 1}
              </span>
              <Button variant="outline" size="sm" disabled={!data.hasNextPage} onClick={() => setPage((p) => p + 1)}>
                Siguiente
              </Button>
            </div>
          </div>
        </>
      )}

      <PaymentModal appointment={payingFor} onClose={() => setPayingFor(null)} />
      <AppointmentDetailModal appointment={selected} onClose={() => setSelected(null)} />
      <NewAppointmentModal open={newOpen} initial={newInitial} onClose={() => setNewOpen(false)} />
    </div>
  )
}

function PaymentModal({ appointment, onClose }: { appointment: Appointment | null; onClose: () => void }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<PaymentStatus>('Unpaid')
  const [amount, setAmount] = useState('0')

  // Sincroniza cuando cambia la cita seleccionada.
  useEffect(() => {
    if (appointment) {
      setStatus(appointment.paymentStatus)
      setAmount(String(appointment.amountPaid))
    }
  }, [appointment])

  const mutation = useMutation({
    mutationFn: () => appointmentsApi.updatePayment(appointment!.id, status, Number(amount) || 0),
    onSuccess: () => {
      toast.success('Pago actualizado.')
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      onClose()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  return (
    <Modal open={!!appointment} onClose={onClose} title="Actualizar pago">
      {appointment && (
        <div className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-3 text-sm">
            <p className="font-medium text-slate-800">{appointment.service.name}</p>
            <p className="text-slate-500">
              {appointment.client.fullName} · Total {formatCurrency(appointment.price, appointment.currency)}
            </p>
          </div>
          <Select label="Estado de pago" value={status} onChange={(e) => setStatus(e.target.value as PaymentStatus)}>
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PAYMENT_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
          {status === 'Deposit' && (
            <Input
              label="Monto abonado"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={() => mutation.mutate()} loading={mutation.isPending}>
              Guardar
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}

interface NewAppointmentInitial {
  date?: string
  time?: string // 'HH:mm'
  staffMemberId?: number
}

function NewAppointmentModal({
  open,
  initial,
  onClose,
}: {
  open: boolean
  initial?: NewAppointmentInitial
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const currency = useBusinessCurrency()
  const [clientId, setClientId] = useState<number | ''>('')
  const [serviceId, setServiceId] = useState<number | ''>('')
  const [staffMemberId, setStaffMemberId] = useState<number | ''>('')
  const [date, setDate] = useState(toDateKey(new Date()))
  const [startTime, setStartTime] = useState('')
  const [notes, setNotes] = useState('')
  const [desiredTime, setDesiredTime] = useState<string | undefined>()
  const [desiredStaff, setDesiredStaff] = useState<number | undefined>()

  // Al abrir, aplica los valores iniciales (p. ej. venidos de un clic en el calendario).
  useEffect(() => {
    if (!open) return
    setClientId('')
    setServiceId('')
    setStaffMemberId('')
    setStartTime('')
    setNotes('')
    setDate(initial?.date ?? toDateKey(new Date()))
    setDesiredTime(initial?.time)
    setDesiredStaff(initial?.staffMemberId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const clientsQuery = useQuery({
    queryKey: ['clients', 'picker'],
    queryFn: () => clientsApi.list({ pageSize: 100 }),
    enabled: open,
  })
  const servicesQuery = useQuery({ queryKey: ['services'], queryFn: () => servicesApi.list(), enabled: open })
  const staffForServiceQuery = useQuery({
    queryKey: ['staff', 'for-service', serviceId],
    queryFn: () => staffApi.list({ serviceId: Number(serviceId) }),
    enabled: open && !!serviceId,
  })
  const availabilityQuery = useQuery({
    queryKey: ['availability', serviceId, date, staffMemberId],
    queryFn: () => availabilityApi.get({ serviceId: Number(serviceId), date, staffId: Number(staffMemberId) }),
    enabled: open && !!serviceId && !!staffMemberId && !!date,
    staleTime: 0,
  })

  const slots = availabilityQuery.data?.find((s) => s.staffMemberId === Number(staffMemberId))?.slots ?? []

  // Auto-selecciona el personal deseado cuando ya ofrece el servicio elegido.
  useEffect(() => {
    if (desiredStaff && !staffMemberId && staffForServiceQuery.data?.some((m) => m.id === desiredStaff)) {
      setStaffMemberId(desiredStaff)
      setDesiredStaff(undefined)
    }
  }, [staffForServiceQuery.data, desiredStaff, staffMemberId])

  // Auto-selecciona la hora deseada si está disponible.
  useEffect(() => {
    if (desiredTime && !startTime && slots.length) {
      const match = slots.find((s) => formatTime(s.start) === desiredTime)
      if (match) {
        setStartTime(match.start)
        setDesiredTime(undefined)
      }
    }
  }, [slots, desiredTime, startTime])

  const mutation = useMutation({
    mutationFn: (payload: AdminCreatePayload) => appointmentsApi.adminCreate(payload),
    onSuccess: () => {
      toast.success('Cita creada.')
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['availability'] })
      resetAndClose()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  function resetAndClose() {
    setClientId('')
    setServiceId('')
    setStaffMemberId('')
    setStartTime('')
    setNotes('')
    onClose()
  }

  function handleSubmit() {
    if (!clientId || !serviceId || !staffMemberId || !startTime) {
      toast.error('Completa todos los campos y elige un horario.')
      return
    }
    mutation.mutate({
      clientId: Number(clientId),
      serviceId: Number(serviceId),
      staffMemberId: Number(staffMemberId),
      startTime,
      notes: notes || undefined,
    })
  }

  return (
    <Modal open={open} onClose={resetAndClose} title="Nueva cita">
      <div className="space-y-4">
        <Select label="Cliente" value={clientId} onChange={(e) => setClientId(e.target.value ? Number(e.target.value) : '')}>
          <option value="">Selecciona un cliente…</option>
          {clientsQuery.data?.items.map((c) => (
            <option key={c.id} value={c.id}>
              {c.firstName} {c.lastName} · {c.email}
            </option>
          ))}
        </Select>

        <Select
          label="Servicio"
          value={serviceId}
          onChange={(e) => {
            setServiceId(e.target.value ? Number(e.target.value) : '')
            setStaffMemberId('')
            setStartTime('')
          }}
        >
          <option value="">Selecciona un servicio…</option>
          {servicesQuery.data?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} · {formatServicePrice(s, currency)}
            </option>
          ))}
        </Select>

        {serviceId !== '' && (
          <Select
            label="Personal"
            value={staffMemberId}
            onChange={(e) => {
              setStaffMemberId(e.target.value ? Number(e.target.value) : '')
              setStartTime('')
            }}
          >
            <option value="">Selecciona al profesional…</option>
            {staffForServiceQuery.data?.map((m) => (
              <option key={m.id} value={m.id}>
                {m.firstName} {m.lastName}
              </option>
            ))}
          </Select>
        )}

        {staffMemberId !== '' && (
          <>
            <Input
              label="Fecha"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                setStartTime('')
              }}
            />
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Horario</p>
              {availabilityQuery.isLoading ? (
                <p className="text-sm text-slate-400">Cargando disponibilidad…</p>
              ) : slots.length === 0 ? (
                <p className="text-sm text-slate-400">Sin horarios disponibles para esta fecha.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.start}
                      onClick={() => setStartTime(slot.start)}
                      className={
                        'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ' +
                        (startTime === slot.start
                          ? 'border-brand-600 bg-brand-600 text-white'
                          : 'border-slate-200 text-slate-700 hover:border-brand-400')
                      }
                    >
                      {formatTime(slot.start)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <Textarea label="Notas (opcional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={resetAndClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} loading={mutation.isPending}>
            Crear cita
          </Button>
        </div>
      </div>
    </Modal>
  )
}
