import type { ComponentType } from 'react'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Clock, DollarSign, Users, Scissors, UserCog, CalendarCheck, Copy, Check, Share2, Sparkles, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { dashboardApi } from '@/api/dashboard'
import { businessesApi } from '@/api/businesses'
import { subscriptionApi } from '@/api/subscription'
import type { Subscription } from '@/types'
import { getErrorMessage } from '@/lib/api'
import { CURRENCIES } from '@/lib/constants'
import { formatCurrency, formatTime } from '@/lib/utils'
import { PageHeader } from '@/components/admin/PageHeader'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { StatusBadge } from '@/components/StatusBadge'

export function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => dashboardApi.summary() })
  const businessQuery = useQuery({ queryKey: ['business-current'], queryFn: () => businessesApi.current() })
  const subscriptionQuery = useQuery({ queryKey: ['subscription-current'], queryFn: () => subscriptionApi.current() })

  if (isLoading || !data) return <PageLoader />

  const currency = businessQuery.data?.currency ?? 'COP'

  return (
    <div>
      <PageHeader title="Dashboard" description="Resumen general de tu negocio." />

      {subscriptionQuery.data && <SubscriptionBanner subscription={subscriptionQuery.data} />}

      {businessQuery.data && (
        <ShareLinkCard
          slug={businessQuery.data.slug}
          name={businessQuery.data.name}
          currency={businessQuery.data.currency}
        />
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={CalendarDays} label="Citas hoy" value={data.todayAppointments} tone="brand" />
        <StatCard icon={Clock} label="Pendientes" value={data.pendingAppointments} tone="amber" />
        <StatCard icon={CalendarCheck} label="Próximas" value={data.upcomingAppointments} tone="blue" />
        <StatCard icon={DollarSign} label="Ingresos del mes" value={formatCurrency(data.monthRevenue, currency)} tone="emerald" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Clientes" value={data.totalClients} tone="slate" />
        <StatCard icon={Scissors} label="Servicios activos" value={data.activeServices} tone="slate" />
        <StatCard icon={UserCog} label="Personal activo" value={data.activeStaff} tone="slate" />
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Agenda de hoy</h2>
        {data.todaySchedule.length === 0 ? (
          <EmptyState title="Sin citas para hoy" description="Disfruta el día libre o revisa las próximas." />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Hora</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Servicio</th>
                  <th className="px-4 py-3 font-medium">Profesional</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.todaySchedule.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{formatTime(a.startTime)}</td>
                    <td className="px-4 py-3 text-slate-700">{a.client.fullName}</td>
                    <td className="px-4 py-3 text-slate-700">{a.service.name}</td>
                    <td className="px-4 py-3 text-slate-700">{a.staff.fullName}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function SubscriptionBanner({ subscription }: { subscription: Subscription }) {
  const { status, daysRemaining, planName } = subscription

  if (status === 'Active') return null

  if (status === 'Trialing') {
    return (
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-semibold text-amber-900">
            Estás en tu prueba gratuita
            {typeof daysRemaining === 'number' ? ` · te ${daysRemaining === 1 ? 'queda' : 'quedan'} ${daysRemaining} día${daysRemaining === 1 ? '' : 's'}` : ''}
          </p>
          <p className="text-sm text-amber-700">
            Al finalizar la prueba necesitarás un plan activo para seguir recibiendo reservas.
          </p>
        </div>
      </div>
    )
  }

  // Expired / Cancelled
  return (
    <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
      <div>
        <p className="font-semibold text-rose-900">
          {status === 'Cancelled' ? 'Tu suscripción está cancelada' : 'Tu suscripción expiró'}
          {planName ? ` · Plan ${planName}` : ''}
        </p>
        <p className="text-sm text-rose-700">
          Renueva tu plan para seguir gestionando tu negocio y recibiendo reservas.
        </p>
      </div>
    </div>
  )
}

function ShareLinkCard({ slug, name, currency }: { slug: string; name: string; currency: string }) {
  const queryClient = useQueryClient()
  const [copied, setCopied] = useState(false)
  const [editName, setEditName] = useState(name)
  const [editCurrency, setEditCurrency] = useState(currency)
  const url = `${window.location.origin}/reservar/${slug}`

  const dirty = editName.trim() !== name || editCurrency !== currency

  const mutation = useMutation({
    mutationFn: () => businessesApi.update({ name: editName.trim(), currency: editCurrency }),
    onSuccess: () => {
      toast.success('Configuración actualizada')
      queryClient.invalidateQueries({ queryKey: ['business-current'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success('Enlace copiado')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('No se pudo copiar')
    }
  }

  return (
    <div className="mb-6 rounded-xl border border-brand-200 bg-brand-50/60 p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Share2 className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-slate-900">Tu enlace de reservas</p>
          <p className="text-sm text-slate-500">Compártelo con tus clientes para que reserven en tu empresa.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <code className="flex-1 truncate rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
              {url}
            </code>
            <button
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Abrir
            </a>
          </div>

          {/* Configuración: nombre y moneda */}
          <div className="mt-4 grid gap-3 border-t border-brand-100 pt-4 sm:grid-cols-[2fr_1.5fr_auto] sm:items-end">
            <Input label="Nombre del negocio" value={editName} onChange={(e) => setEditName(e.target.value)} />
            <Select label="Moneda" value={editCurrency} onChange={(e) => setEditCurrency(e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </Select>
            <Button onClick={() => mutation.mutate()} loading={mutation.isPending} disabled={!dirty}>
              Guardar
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

const tones: Record<string, string> = {
  brand: 'bg-brand-50 text-brand-600',
  amber: 'bg-amber-50 text-amber-600',
  blue: 'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  slate: 'bg-slate-100 text-slate-600',
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  value: string | number
  tone: keyof typeof tones
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:gap-4 sm:p-5">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 ${tones[tone]}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-slate-500 sm:text-sm">{label}</p>
        <p className="text-lg font-bold leading-tight text-slate-900 sm:text-xl">{value}</p>
      </div>
    </div>
  )
}
