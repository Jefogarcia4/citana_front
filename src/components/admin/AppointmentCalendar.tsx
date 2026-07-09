import { useMemo, useState } from 'react'
import type { MouseEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { addDays, eachDayOfInterval, format, isSameDay, isToday, startOfDay, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { appointmentsApi } from '@/api/appointments'
import type { Appointment, AppointmentStatus } from '@/types'
import { cn, formatTime } from '@/lib/utils'
import { Spinner } from '@/components/ui/Spinner'

const HOUR_HEIGHT = 56 // px por hora
const MIN_BLOCK = 24

/** Estilos de bloque por estado de la cita. */
const BLOCK_STYLES: Record<AppointmentStatus, string> = {
  Pending: 'border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100',
  Confirmed: 'border-blue-400 bg-blue-50 text-blue-900 hover:bg-blue-100',
  Completed: 'border-emerald-400 bg-emerald-50 text-emerald-900 hover:bg-emerald-100',
  Cancelled: 'border-rose-300 bg-rose-50 text-rose-600 line-through opacity-70 hover:opacity-90',
  NoShow: 'border-slate-400 bg-slate-100 text-slate-600 hover:bg-slate-200',
}

const SNAP = 30 // minutos a los que se ajusta el clic para crear

interface Props {
  staffId?: number
  status?: AppointmentStatus | ''
  onSelect: (appointment: Appointment) => void
  /** Clic en un espacio libre del calendario para crear una cita en esa fecha/hora. */
  onCreate?: (start: Date) => void
}

export function AppointmentCalendar({ staffId, status, onSelect, onCreate }: Props) {
  // En móvil arranca en vista Día (la Semana requiere scroll horizontal).
  const [mode, setMode] = useState<'day' | 'week'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'day' : 'week',
  )
  const [anchor, setAnchor] = useState<Date>(new Date())

  const rangeStart = mode === 'week' ? startOfWeek(anchor, { weekStartsOn: 1 }) : startOfDay(anchor)
  const days = useMemo(
    () =>
      mode === 'week'
        ? eachDayOfInterval({ start: rangeStart, end: addDays(rangeStart, 6) })
        : [rangeStart],
    [mode, rangeStart],
  )
  const rangeEnd = addDays(rangeStart, days.length)

  const iso = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm:ss")
  const { data, isLoading } = useQuery({
    queryKey: ['appointments-calendar', staffId ?? null, mode, iso(rangeStart)],
    queryFn: () => appointmentsApi.calendar({ from: iso(rangeStart), to: iso(rangeEnd), staffId }),
    staleTime: 0,
  })

  const events = useMemo(
    () => (data ?? []).filter((a) => !status || a.status === status),
    [data, status],
  )

  // Rango de horas visible (por defecto 8–20, se expande para abarcar todas las citas).
  const { startHour, endHour } = useMemo(() => computeHourRange(events), [events])
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i)
  const gridHeight = (endHour - startHour) * HOUR_HEIGHT

  function move(dir: -1 | 1) {
    setAnchor((a) => addDays(a, dir * (mode === 'week' ? 7 : 1)))
  }

  const rangeLabel =
    mode === 'week'
      ? `${format(rangeStart, "d 'de' MMM", { locale: es })} – ${format(addDays(rangeStart, 6), "d 'de' MMM yyyy", { locale: es })}`
      : format(rangeStart, "EEEE d 'de' MMMM yyyy", { locale: es })

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      {/* Barra de control */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => move(-1)}
            className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setAnchor(new Date())}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hoy
          </button>
          <button
            onClick={() => move(1)}
            className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50"
            aria-label="Siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="ml-1 text-sm font-semibold capitalize text-slate-800">{rangeLabel}</span>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 p-0.5">
          {(['day', 'week'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                'rounded-md px-3 py-1 text-sm font-medium transition-colors',
                mode === m ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100',
              )}
            >
              {m === 'day' ? 'Día' : 'Semana'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-7 w-7" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className={cn('min-w-[720px]', mode === 'day' && 'min-w-0')}>
            {/* Encabezado de días */}
            <div className="flex border-b border-slate-100">
              <div className="w-14 shrink-0" />
              {days.map((d) => (
                <div key={d.toISOString()} className="flex-1 border-l border-slate-100 py-2 text-center">
                  <p className="text-xs uppercase text-slate-400">{format(d, 'EEE', { locale: es })}</p>
                  <p
                    className={cn(
                      'mx-auto mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold',
                      isToday(d) ? 'bg-brand-600 text-white' : 'text-slate-800',
                    )}
                  >
                    {format(d, 'd')}
                  </p>
                </div>
              ))}
            </div>

            {/* Rejilla horaria */}
            <div className="flex">
              {/* Columna de horas */}
              <div className="w-14 shrink-0">
                <div style={{ height: gridHeight }} className="relative">
                  {hours.map((h, i) => (
                    <div
                      key={h}
                      className="absolute right-2 -translate-y-1/2 text-xs text-slate-400"
                      style={{ top: i * HOUR_HEIGHT }}
                    >
                      {i === 0 ? '' : `${String(h).padStart(2, '0')}:00`}
                    </div>
                  ))}
                </div>
              </div>

              {/* Columnas de días */}
              {days.map((day) => (
                <DayColumn
                  key={day.toISOString()}
                  day={day}
                  events={events.filter((e) => isSameDay(new Date(e.startTime), day))}
                  startHour={startHour}
                  endHour={endHour}
                  hours={hours}
                  gridHeight={gridHeight}
                  onSelect={onSelect}
                  onCreate={onCreate}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DayColumn({
  day,
  events,
  startHour,
  endHour,
  hours,
  gridHeight,
  onSelect,
  onCreate,
}: {
  day: Date
  events: Appointment[]
  startHour: number
  endHour: number
  hours: number[]
  gridHeight: number
  onSelect: (a: Appointment) => void
  onCreate?: (start: Date) => void
}) {
  const laidOut = useMemo(() => layoutDayEvents(events), [events])

  // Línea de "ahora" solo en la columna de hoy.
  const now = new Date()
  const showNow = isToday(day) && now.getHours() >= startHour && now.getHours() < endHour
  const nowTop = ((now.getHours() * 60 + now.getMinutes() - startHour * 60) / 60) * HOUR_HEIGHT

  function handleCreate(e: MouseEvent<HTMLDivElement>) {
    if (!onCreate) return
    const rect = e.currentTarget.getBoundingClientRect()
    const y = e.clientY - rect.top
    const minutesFromStart = Math.max(0, Math.floor((y / HOUR_HEIGHT) * 60 / SNAP) * SNAP)
    const start = new Date(day)
    start.setHours(0, startHour * 60 + minutesFromStart, 0, 0)
    onCreate(start)
  }

  return (
    <div
      className={cn('relative flex-1 border-l border-slate-100', onCreate && 'cursor-pointer hover:bg-brand-50/30')}
      style={{ height: gridHeight }}
      onClick={handleCreate}
      title={onCreate ? 'Clic para crear una cita' : undefined}
    >
      {/* Líneas de hora */}
      {hours.map((h, i) => (
        <div
          key={h}
          className="pointer-events-none absolute inset-x-0 border-t border-slate-100"
          style={{ top: i * HOUR_HEIGHT }}
        />
      ))}

      {showNow && (
        <div className="pointer-events-none absolute inset-x-0 z-20" style={{ top: nowTop }}>
          <div className="relative">
            <span className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-rose-500" />
            <div className="border-t border-rose-500" />
          </div>
        </div>
      )}

      {laidOut.map(({ event, col, cols }) => {
        const start = new Date(event.startTime)
        const end = new Date(event.endTime)
        const top = ((start.getHours() * 60 + start.getMinutes() - startHour * 60) / 60) * HOUR_HEIGHT
        const rawHeight = ((end.getTime() - start.getTime()) / 60000 / 60) * HOUR_HEIGHT
        const height = Math.max(MIN_BLOCK, rawHeight)
        const widthPct = 100 / cols
        return (
          <button
            key={event.id}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(event)
            }}
            className={cn(
              'absolute overflow-hidden rounded-md border-l-4 px-2 py-1 text-left text-xs shadow-sm transition-colors',
              BLOCK_STYLES[event.status],
            )}
            style={{
              top: top + 1,
              height: height - 2,
              left: `calc(${col * widthPct}% + 2px)`,
              width: `calc(${widthPct}% - 4px)`,
            }}
            title={`${formatTime(event.startTime)}–${formatTime(event.endTime)} · ${event.client.fullName} · ${event.service.name}`}
          >
            <p className="font-semibold leading-tight">
              {formatTime(event.startTime)} {event.client.fullName}
            </p>
            {height > 34 && <p className="truncate leading-tight opacity-80">{event.service.name}</p>}
          </button>
        )
      })}
    </div>
  )
}

// ---------------- Helpers ----------------

function computeHourRange(events: Appointment[]) {
  let startHour = 8
  let endHour = 20
  for (const e of events) {
    const s = new Date(e.startTime)
    const en = new Date(e.endTime)
    startHour = Math.min(startHour, s.getHours())
    endHour = Math.max(endHour, en.getHours() + (en.getMinutes() > 0 ? 1 : 0))
  }
  startHour = Math.max(0, Math.min(startHour, 23))
  endHour = Math.min(24, Math.max(endHour, startHour + 1))
  return { startHour, endHour }
}

interface LaidOut {
  event: Appointment
  col: number
  cols: number
}

/** Coloca en columnas las citas que se solapan (agrupadas por bloques contiguos). */
function layoutDayEvents(events: Appointment[]): LaidOut[] {
  const sorted = [...events].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
  )

  const result: LaidOut[] = []
  let cluster: Appointment[] = []
  let clusterEnd = -Infinity

  const flush = () => {
    if (cluster.length === 0) return
    const colEnds: number[] = []
    const assigned = cluster.map((e) => {
      const start = new Date(e.startTime).getTime()
      const end = new Date(e.endTime).getTime()
      let col = colEnds.findIndex((ce) => ce <= start)
      if (col === -1) {
        col = colEnds.length
        colEnds.push(end)
      } else {
        colEnds[col] = end
      }
      return { event: e, col }
    })
    const cols = colEnds.length
    for (const a of assigned) result.push({ event: a.event, col: a.col, cols })
    cluster = []
    clusterEnd = -Infinity
  }

  for (const e of sorted) {
    const start = new Date(e.startTime).getTime()
    if (cluster.length > 0 && start >= clusterEnd) flush()
    cluster.push(e)
    clusterEnd = Math.max(clusterEnd, new Date(e.endTime).getTime())
  }
  flush()

  return result
}
