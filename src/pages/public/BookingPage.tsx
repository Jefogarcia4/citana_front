import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDays, isSameDay } from 'date-fns'
import { Check, Clock, DollarSign, ArrowLeft, CalendarCheck, CalendarClock, PartyPopper, Store, Copy } from 'lucide-react'
import toast from 'react-hot-toast'
import { publicApi } from '@/api/public'
import type { BookPayload } from '@/api/appointments'
import type { Appointment, AvailabilitySlot, Service, StaffAvailability } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage } from '@/lib/api'
import { cn, formatCurrency, formatServiceDuration, formatServicePrice, formatDate, formatTime, toDateKey, DAY_NAMES_SHORT } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { PageLoader, Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'

interface SelectedSlot {
  staffId: number
  staffName: string
  slot: AvailabilitySlot
}

export function BookingPage() {
  const { identifier = '' } = useParams()
  const { user } = useAuth()
  const [service, setService] = useState<Service | null>(null)
  const [date, setDate] = useState<Date>(new Date())
  const [selected, setSelected] = useState<SelectedSlot | null>(null)
  const [confirmed, setConfirmed] = useState<Appointment | null>(null)

  const businessQuery = useQuery({
    queryKey: ['public-business', identifier],
    queryFn: () => publicApi.business(identifier),
    retry: false,
  })

  const servicesQuery = useQuery({
    queryKey: ['public-services', identifier],
    queryFn: () => publicApi.services(identifier),
    enabled: !!businessQuery.data,
  })

  const dateKey = toDateKey(date)
  const availabilityQuery = useQuery({
    queryKey: ['public-availability', identifier, service?.id, dateKey],
    queryFn: () => publicApi.availability(identifier, { serviceId: service!.id, date: dateKey }),
    enabled: !!service,
    staleTime: 0, // la disponibilidad debe reflejar siempre el estado real
  })

  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)), [])

  const step = confirmed ? 4 : selected ? 3 : service ? 2 : 1

  function resetAll() {
    setService(null)
    setSelected(null)
    setConfirmed(null)
    setDate(new Date())
  }

  if (businessQuery.isLoading) return <PageLoader label="Cargando…" />

  if (businessQuery.isError || !businessQuery.data) {
    return (
      <div className="mx-auto max-w-lg py-10">
        <EmptyState
          icon={<Store className="h-8 w-8" />}
          title="Empresa no encontrada"
          description="El enlace de reservas no es válido o la empresa ya no está disponible."
        />
      </div>
    )
  }

  const business = businessQuery.data

  if (confirmed) {
    return <SuccessCard appointment={confirmed} onReset={resetAll} />
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Acceso para consultar / cancelar citas */}
      <div className="mb-4 flex justify-end">
        <Link
          to={user ? '/mis-citas' : '/login'}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:border-brand-300 hover:text-brand-700"
        >
          <CalendarClock className="h-4 w-4" /> ¿Ya tienes una cita? Consulta o cancela
        </Link>
      </div>

      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
          <Store className="h-4 w-4" /> {business.name}
        </span>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">Reserva tu cita</h1>
        <p className="mt-2 text-slate-500">Elige el servicio, la fecha y el horario que prefieras.</p>
      </div>

      <Stepper step={step} />

      {/* Paso 1: Servicio */}
      {step === 1 && (
        <div className="mt-8">
          {servicesQuery.isLoading ? (
            <PageLoader label="Cargando servicios…" />
          ) : servicesQuery.data && servicesQuery.data.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {servicesQuery.data.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setService(s)}
                  className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:border-brand-400 hover:shadow-md"
                >
                  <span className="font-semibold text-slate-900 group-hover:text-brand-700">{s.name}</span>
                  {s.description && <span className="mt-1 text-sm text-slate-500">{s.description}</span>}
                  <span className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4 text-slate-400" /> {formatServiceDuration(s.durationMinutes, s.durationUnit)}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-brand-700">
                      <DollarSign className="h-4 w-4" /> {formatServicePrice(s, business.currency)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState title="No hay servicios disponibles" description="Este negocio aún no publicó servicios." />
          )}
        </div>
      )}

      {/* Paso 2: Fecha y horario */}
      {step === 2 && service && (
        <div className="mt-8 space-y-6">
          <SelectionSummary service={service} currency={business.currency} onBack={() => setService(null)} />

          <div>
            <p className="mb-3 text-sm font-medium text-slate-700">Selecciona una fecha</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {days.map((d) => {
                const active = isSameDay(d, date)
                return (
                  <button
                    key={d.toISOString()}
                    onClick={() => setDate(d)}
                    className={cn(
                      'flex w-16 shrink-0 flex-col items-center rounded-xl border py-3 transition-colors',
                      active
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300',
                    )}
                  >
                    <span className="text-xs">{DAY_NAMES_SHORT[d.getDay()]}</span>
                    <span className="text-lg font-bold">{d.getDate()}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-medium text-slate-700">
              Horarios disponibles · {formatDate(date.toISOString(), "EEEE d 'de' MMMM")}
            </p>
            {availabilityQuery.isLoading ? (
              <div className="flex justify-center py-10">
                <Spinner className="h-7 w-7" />
              </div>
            ) : (
              <AvailabilityList
                data={availabilityQuery.data ?? []}
                onPick={(staffId, staffName, slot) => setSelected({ staffId, staffName, slot })}
              />
            )}
          </div>
        </div>
      )}

      {/* Paso 3: Confirmar */}
      {step === 3 && service && selected && (
        <ConfirmStep
          identifier={identifier}
          service={service}
          currency={business.currency}
          selected={selected}
          defaultValues={{
            clientFirstName: user?.firstName ?? '',
            clientLastName: user?.lastName ?? '',
            clientEmail: user?.email ?? '',
            clientPhone: user?.phone ?? '',
            notes: '',
          }}
          isGuest={!user}
          onBack={() => setSelected(null)}
          onConfirmed={setConfirmed}
        />
      )}
    </div>
  )
}

const contactSchema = z.object({
  clientFirstName: z.string().min(1, 'Ingrese su nombre'),
  clientLastName: z.string().min(1, 'Ingrese su apellido'),
  clientEmail: z.string().email('Correo no válido'),
  clientPhone: z.string().optional(),
  notes: z.string().optional(),
})
type ContactValues = z.infer<typeof contactSchema>

function ConfirmStep({
  identifier,
  service,
  currency,
  selected,
  defaultValues,
  isGuest,
  onBack,
  onConfirmed,
}: {
  identifier: string
  service: Service
  currency: string
  selected: SelectedSlot
  defaultValues: ContactValues
  isGuest: boolean
  onBack: () => void
  onConfirmed: (a: Appointment) => void
}) {
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues })

  const mutation = useMutation({
    mutationFn: (payload: BookPayload) => publicApi.book(identifier, payload),
    onSuccess: (appt) => {
      toast.success('¡Cita reservada!')
      // El horario queda ocupado: refrescamos la disponibilidad.
      queryClient.invalidateQueries({ queryKey: ['public-availability'] })
      onConfirmed(appt)
    },
    onError: (err) => toast.error(getErrorMessage(err, 'No se pudo completar la reserva.')),
  })

  function onSubmit(values: ContactValues) {
    mutation.mutate({
      serviceId: service.id,
      staffMemberId: selected.staffId,
      startTime: selected.slot.start,
      clientFirstName: values.clientFirstName,
      clientLastName: values.clientLastName,
      clientEmail: values.clientEmail,
      clientPhone: values.clientPhone || undefined,
      notes: values.notes || undefined,
    })
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-5">
      <div className="md:col-span-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Tus datos</h3>
          <p className="mt-1 text-sm text-slate-500">
            {isGuest ? 'Reserva como invitado; puedes crear una cuenta más tarde.' : 'Confirma tus datos de contacto.'}
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Nombre" error={errors.clientFirstName?.message} {...register('clientFirstName')} />
              <Input label="Apellido" error={errors.clientLastName?.message} {...register('clientLastName')} />
            </div>
            <Input label="Correo" type="email" error={errors.clientEmail?.message} {...register('clientEmail')} />
            <Input label="Teléfono (opcional)" {...register('clientPhone')} />
            <Textarea label="Notas (opcional)" rows={3} {...register('notes')} />
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onBack}>
                <ArrowLeft className="h-4 w-4" /> Volver
              </Button>
              <Button type="submit" className="flex-1" loading={mutation.isPending}>
                Confirmar reserva
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="md:col-span-2">
        <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-6">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-brand-700">Resumen</h4>
          <dl className="mt-4 space-y-3 text-sm">
            <SummaryRow label="Servicio" value={service.name} />
            <SummaryRow label="Profesional" value={selected.staffName} />
            <SummaryRow label="Fecha" value={formatDate(selected.slot.start, "EEEE d 'de' MMMM")} />
            <SummaryRow
              label="Hora"
              value={`${formatTime(selected.slot.start)} – ${formatTime(selected.slot.end)}`}
            />
            <div className="border-t border-brand-100 pt-3">
              <SummaryRow
                label={service.priceType === 'Range' ? 'Precio' : 'Total'}
                value={formatServicePrice(service, currency)}
                strong
              />
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}

function Stepper({ step }: { step: number }) {
  const steps = ['Servicio', 'Fecha y hora', 'Confirmar']
  return (
    <div className="flex items-center justify-center">
      {steps.map((label, i) => {
        const n = i + 1
        const done = step > n
        const active = step === n
        return (
          <div key={label} className="flex items-center">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold',
                  done && 'bg-brand-600 text-white',
                  active && 'bg-brand-600 text-white ring-4 ring-brand-100',
                  !done && !active && 'bg-slate-200 text-slate-500',
                )}
              >
                {done ? <Check className="h-4 w-4" /> : n}
              </span>
              <span
                className={cn(
                  'hidden text-sm font-medium sm:block',
                  active || done ? 'text-slate-900' : 'text-slate-400',
                )}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && <div className="mx-3 h-px w-8 bg-slate-200 sm:w-14" />}
          </div>
        )
      })}
    </div>
  )
}

function SelectionSummary({ service, currency, onBack }: { service: Service; currency: string; onBack: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3">
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-400">Servicio seleccionado</p>
        <p className="font-semibold text-slate-900">
          {service.name} · {formatServicePrice(service, currency)} ·{' '}
          {formatServiceDuration(service.durationMinutes, service.durationUnit)}
        </p>
      </div>
      <Button variant="ghost" size="sm" onClick={onBack}>
        Cambiar
      </Button>
    </div>
  )
}

function AvailabilityList({
  data,
  onPick,
}: {
  data: StaffAvailability[]
  onPick: (staffId: number, staffName: string, slot: AvailabilitySlot) => void
}) {
  const withSlots = data.filter((s) => s.slots.length > 0)
  if (withSlots.length === 0) {
    return (
      <EmptyState
        icon={<CalendarCheck className="h-8 w-8" />}
        title="Sin horarios disponibles"
        description="No hay disponibilidad para esta fecha. Prueba con otro día."
      />
    )
  }

  return (
    <div className="space-y-4">
      {withSlots.map((staff) => (
        <div key={staff.staffMemberId} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3">
            <p className="font-semibold text-slate-900">{staff.staffName}</p>
            {staff.title && <p className="text-xs text-slate-500">{staff.title}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {staff.slots.map((slot) => (
              <button
                key={slot.start}
                onClick={() => onPick(staff.staffMemberId, staff.staffName, slot)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700"
              >
                {formatTime(slot.start)}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className={cn('text-right', strong ? 'text-base font-bold text-slate-900' : 'font-medium text-slate-700')}>
        {value}
      </dd>
    </div>
  )
}

function SuccessCard({ appointment, onReset }: { appointment: Appointment; onReset: () => void }) {
  const [copied, setCopied] = useState(false)
  const manageUrl = `${window.location.origin}/cita/${appointment.publicToken}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(manageUrl)
      setCopied(true)
      toast.success('Enlace copiado')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('No se pudo copiar')
    }
  }

  return (
    <div className="mx-auto max-w-lg py-8">
      <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <PartyPopper className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">¡Cita confirmada!</h2>
        <p className="mt-2 text-slate-500">Te esperamos. Aquí están los detalles de tu reserva.</p>

        <div className="mt-6 space-y-3 rounded-xl bg-slate-50 p-5 text-left text-sm">
          <SummaryRow label="Negocio" value={appointment.businessName} />
          <SummaryRow label="Servicio" value={appointment.service.name} />
          <SummaryRow label="Profesional" value={appointment.staff.fullName} />
          <SummaryRow label="Fecha" value={formatDate(appointment.startTime, "EEEE d 'de' MMMM")} />
          <SummaryRow
            label="Hora"
            value={`${formatTime(appointment.startTime)} – ${formatTime(appointment.endTime)}`}
          />
          <SummaryRow label="Total" value={formatCurrency(appointment.price, appointment.currency)} strong />
        </div>

        {/* Enlace para gestionar / cancelar sin cuenta */}
        <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/60 p-4 text-left">
          <p className="text-sm font-semibold text-brand-800">Guarda tu enlace de gestión</p>
          <p className="mt-0.5 text-xs text-brand-700/80">
            Con este enlace puedes consultar o cancelar tu cita cuando quieras, sin iniciar sesión.
          </p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600">
              {manageUrl}
            </code>
            <button
              onClick={copy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <Link
            to={`/cita/${appointment.publicToken}`}
            className="mt-2 inline-block text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Abrir gestión de mi cita →
          </Link>
        </div>

        <Button className="mt-5 w-full" onClick={onReset}>
          Reservar otra cita
        </Button>
      </div>
    </div>
  )
}
