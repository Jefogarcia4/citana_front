import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { staffApi } from '@/api/staff'
import type { TimeOffPayload } from '@/api/staff'
import type { ScheduleBlockInput } from '@/types'
import { getErrorMessage } from '@/lib/api'
import { DAY_NAMES, formatDateTime } from '@/lib/utils'
import { PageLoader } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'

// Orden de presentación: lunes a domingo.
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]

interface DayRow {
  enabled: boolean
  start: string
  end: string
}

export function StaffDetailPage() {
  const { id } = useParams()
  const staffId = Number(id)
  const queryClient = useQueryClient()

  const detailQuery = useQuery({ queryKey: ['staff', staffId], queryFn: () => staffApi.get(staffId) })
  const scheduleQuery = useQuery({
    queryKey: ['staff', staffId, 'schedule'],
    queryFn: () => staffApi.getSchedule(staffId),
  })
  const timeOffQuery = useQuery({
    queryKey: ['staff', staffId, 'timeoff'],
    queryFn: () => staffApi.getTimeOff(staffId),
  })

  const [days, setDays] = useState<Record<number, DayRow>>({})

  useEffect(() => {
    if (!scheduleQuery.data) return
    const map: Record<number, DayRow> = {}
    for (const d of DAY_ORDER) map[d] = { enabled: false, start: '09:00', end: '17:00' }
    for (const block of scheduleQuery.data) {
      map[block.dayOfWeek] = { enabled: true, start: block.startTime, end: block.endTime }
    }
    setDays(map)
  }, [scheduleQuery.data])

  const saveSchedule = useMutation({
    mutationFn: (blocks: ScheduleBlockInput[]) => staffApi.setSchedule(staffId, blocks),
    onSuccess: () => {
      toast.success('Horario actualizado.')
      queryClient.invalidateQueries({ queryKey: ['staff', staffId, 'schedule'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  function updateDay(day: number, patch: Partial<DayRow>) {
    setDays((prev) => ({ ...prev, [day]: { ...prev[day], ...patch } }))
  }

  function handleSaveSchedule() {
    const blocks: ScheduleBlockInput[] = DAY_ORDER.filter((d) => days[d]?.enabled).map((d) => ({
      dayOfWeek: d,
      startTime: days[d].start,
      endTime: days[d].end,
    }))
    saveSchedule.mutate(blocks)
  }

  if (detailQuery.isLoading || scheduleQuery.isLoading || !detailQuery.data) return <PageLoader />
  const staff = detailQuery.data

  return (
    <div className="max-w-4xl">
      <Link to="/admin/personal" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" /> Volver a personal
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {staff.firstName} {staff.lastName}
        </h1>
        {staff.title && <p className="text-slate-500">{staff.title}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Horario */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-slate-900">Horario semanal</h2>
              <p className="text-sm text-slate-500">Marca los días laborables y define el horario de atención.</p>
            </CardHeader>
            <CardBody className="space-y-2">
              {DAY_ORDER.map((d) => {
                const row = days[d] ?? { enabled: false, start: '09:00', end: '17:00' }
                return (
                  <div key={d} className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2">
                    <label className="flex w-32 items-center gap-2 text-sm font-medium text-slate-700">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300"
                        checked={row.enabled}
                        onChange={(e) => updateDay(d, { enabled: e.target.checked })}
                      />
                      {DAY_NAMES[d]}
                    </label>
                    <input
                      type="time"
                      disabled={!row.enabled}
                      value={row.start}
                      onChange={(e) => updateDay(d, { start: e.target.value })}
                      className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm disabled:bg-slate-50 disabled:text-slate-400"
                    />
                    <span className="text-slate-400">–</span>
                    <input
                      type="time"
                      disabled={!row.enabled}
                      value={row.end}
                      onChange={(e) => updateDay(d, { end: e.target.value })}
                      className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm disabled:bg-slate-50 disabled:text-slate-400"
                    />
                  </div>
                )
              })}
              <div className="pt-2">
                <Button onClick={handleSaveSchedule} loading={saveSchedule.isPending}>
                  Guardar horario
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Servicios + Ausencias */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-slate-900">Servicios</h2>
            </CardHeader>
            <CardBody>
              {staff.services.length === 0 ? (
                <p className="text-sm text-slate-400">Sin servicios asignados. Edítalos desde la lista de personal.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {staff.services.map((s) => (
                    <Badge key={s.id} className="bg-brand-50 text-brand-700 ring-brand-200">
                      {s.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <TimeOffSection
            staffId={staffId}
            items={timeOffQuery.data ?? []}
            loading={timeOffQuery.isLoading}
          />
        </div>
      </div>
    </div>
  )
}

function TimeOffSection({
  staffId,
  items,
  loading,
}: {
  staffId: number
  items: { id: number; startDateTime: string; endDateTime: string; reason?: string | null }[]
  loading: boolean
}) {
  const queryClient = useQueryClient()
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [reason, setReason] = useState('')

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['staff', staffId, 'timeoff'] })

  const addMutation = useMutation({
    mutationFn: (payload: TimeOffPayload) => staffApi.addTimeOff(staffId, payload),
    onSuccess: () => {
      toast.success('Ausencia registrada.')
      setStart('')
      setEnd('')
      setReason('')
      invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const removeMutation = useMutation({
    mutationFn: (timeOffId: number) => staffApi.removeTimeOff(staffId, timeOffId),
    onSuccess: () => {
      toast.success('Ausencia eliminada.')
      invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  function handleAdd() {
    if (!start || !end) {
      toast.error('Indica inicio y fin de la ausencia.')
      return
    }
    addMutation.mutate({ startDateTime: start, endDateTime: end, reason: reason || null })
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold text-slate-900">Ausencias / bloqueos</h2>
        <p className="text-sm text-slate-500">Bloquea períodos en los que no habrá disponibilidad.</p>
      </CardHeader>
      <CardBody className="space-y-3">
        <div className="space-y-2">
          <Input label="Desde" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
          <Input label="Hasta" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
          <Input
            label="Motivo (opcional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Vacaciones, permiso…"
          />
          <Button size="sm" onClick={handleAdd} loading={addMutation.isPending}>
            <Plus className="h-4 w-4" /> Agregar
          </Button>
        </div>

        <div className="border-t border-slate-100 pt-3">
          {loading ? (
            <p className="text-sm text-slate-400">Cargando…</p>
          ) : items.length === 0 ? (
            <EmptyState title="Sin ausencias registradas" />
          ) : (
            <ul className="space-y-2">
              {items.map((t) => (
                <li key={t.id} className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <div>
                    <p className="font-medium text-slate-700">
                      {formatDateTime(t.startDateTime)} → {formatDateTime(t.endDateTime)}
                    </p>
                    {t.reason && <p className="text-slate-500">{t.reason}</p>}
                  </div>
                  <button
                    onClick={() => removeMutation.mutate(t.id)}
                    className="text-slate-400 hover:text-rose-600"
                    title="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
