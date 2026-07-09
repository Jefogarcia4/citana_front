import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  CalendarCheck,
  Clock,
  Share2,
  Users,
  LayoutDashboard,
  CheckCircle2,
  Check,
  Sparkles,
  ArrowRight,
  Wallet,
  Bell,
  Store,
  Zap,
  ShieldCheck,
  Globe,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { plansApi } from '@/api/plans'
import { cn, formatCurrency } from '@/lib/utils'
import type { Plan } from '@/types'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/Reveal'

const features = [
  {
    icon: Share2,
    title: 'Tu link de reservas',
    desc: 'Comparte un enlace único con el nombre de tu negocio y recibe reservas por WhatsApp, redes o tu web.',
    tone: 'text-brand-600 bg-brand-50',
  },
  {
    icon: Clock,
    title: 'Agenda inteligente',
    desc: 'Cada profesional tiene su horario y servicios; los espacios libres se calculan solos y nunca hay choques.',
    tone: 'text-violet-600 bg-violet-50',
  },
  {
    icon: Users,
    title: 'Clientes y equipo',
    desc: 'Administra tu personal, tus clientes y su historial desde un panel simple y ordenado.',
    tone: 'text-sky-600 bg-sky-50',
  },
  {
    icon: Wallet,
    title: 'Control de pagos',
    desc: 'Registra el estado de cada cita y su pago en tu moneda (COP o CLP). Todo bajo control.',
    tone: 'text-emerald-600 bg-emerald-50',
  },
]

const steps = [
  { icon: Store, title: 'Crea tu empresa', desc: 'Regístrate con el nombre de tu establecimiento y obtén tu enlace al instante.' },
  { icon: LayoutDashboard, title: 'Configura', desc: 'Agrega tus servicios, tu equipo y sus horarios en minutos.' },
  { icon: Share2, title: 'Comparte', desc: 'Envía tu enlace de reservas a tus clientes por donde quieras.' },
  { icon: CalendarCheck, title: 'Recibe reservas', desc: 'Gestiona las citas y su estado desde tu panel, 24/7.' },
]

const highlights = [
  { icon: Zap, label: 'Listo en 2 minutos' },
  { icon: Globe, label: 'Reservas 24/7' },
  { icon: ShieldCheck, label: '100% tu marca' },
  { icon: Bell, label: 'Sin llamadas perdidas' },
]

export function LandingPage() {
  const { isAuthenticated, isStaff } = useAuth()

  return (
    <div className="relative min-h-full overflow-x-hidden bg-gradient-to-b from-brand-50 via-white to-violet-50/70">
      {/* Iluminación ambiental de fondo */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-10%] top-[8%] h-[32rem] w-[32rem] rounded-full bg-brand-200/35 blur-3xl" />
        <div className="absolute right-[-8%] top-[40%] h-[34rem] w-[34rem] rounded-full bg-violet-200/30 blur-3xl" />
        <div className="absolute left-[16%] top-[70%] h-[30rem] w-[30rem] rounded-full bg-sky-200/30 blur-3xl" />
        <div className="absolute right-[10%] bottom-[4%] h-[26rem] w-[26rem] rounded-full bg-brand-200/25 blur-3xl" />
      </div>
      {/* ---------------- Nav ---------------- */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-violet-500 text-white shadow-sm">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold text-slate-900">Citas Online</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="#planes"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 sm:block"
            >
              Planes
            </a>
            {isAuthenticated ? (
              <Link to={isStaff ? '/admin' : '/mis-citas'}>
                <Button variant="outline" size="sm">
                  {isStaff ? 'Ir al panel' : 'Mis citas'}
                </Button>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
                >
                  Iniciar sesión
                </Link>
                <Link to="/registro">
                  <Button size="sm">Crear cuenta</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ---------------- Hero ---------------- */}
      <section className="relative isolate overflow-hidden">
        {/* Fondo decorativo animado */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-[-6rem] h-96 w-96 rounded-full bg-brand-300/40 blur-3xl animate-blob" />
          <div className="absolute right-[-6rem] top-10 h-96 w-96 rounded-full bg-violet-300/40 blur-3xl animate-blob [animation-delay:-4s]" />
          <div className="absolute bottom-[-8rem] left-1/3 h-96 w-96 rounded-full bg-sky-300/40 blur-3xl animate-blob [animation-delay:-8s]" />
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
          {/* Texto */}
          <div>
            <span className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-sm font-medium text-brand-700 shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4" /> Tu negocio, reservando en línea
            </span>

            <h1 className="animate-fade-in-up mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 [animation-delay:120ms] sm:text-5xl lg:text-6xl">
              Llena tu agenda,{' '}
              <span className="animate-gradient bg-gradient-to-r from-brand-600 via-violet-500 to-sky-500 bg-clip-text text-transparent">
                sin complicaciones
              </span>
            </h1>

            <p className="animate-fade-in-up mt-5 max-w-xl text-lg text-slate-600 [animation-delay:240ms]">
              Crea tu establecimiento, define tus servicios y tu equipo, y comparte un enlace para que tus
              clientes reserven solos. Tú solo te encargas de atender.
            </p>

            <div className="animate-fade-in-up mt-8 flex flex-wrap items-center gap-3 [animation-delay:360ms]">
              <Link to="/registro">
                <Button size="lg" className="group">
                  Crear cuenta de empresa
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline">
                  Ya tengo cuenta
                </Button>
              </Link>
            </div>

            <div className="animate-fade-in-up mt-10 flex flex-wrap gap-x-6 gap-y-3 [animation-delay:480ms]">
              {highlights.map((h) => (
                <span key={h.label} className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <h.icon className="h-4 w-4 text-brand-600" /> {h.label}
                </span>
              ))}
            </div>
          </div>

          {/* Mockup del producto */}
          <div className="animate-fade-in-up relative [animation-delay:300ms]">
            <HeroMockup />
          </div>
        </div>
      </section>

      {/* ---------------- Franja de confianza ---------------- */}
      <section className="border-y border-white/60 bg-white/55 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:grid-cols-4">
          {[
            { value: '24/7', label: 'Reservas en línea' },
            { value: '0', label: 'Comisiones por cita' },
            { value: '2 min', label: 'Para empezar' },
            { value: '100%', label: 'Con tu marca' },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 90} className="text-center">
              <p className="text-3xl font-extrabold text-slate-900">{s.value}</p>
              <p className="mt-1 text-sm text-slate-500">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section className="mx-auto max-w-6xl px-4 py-20 lg:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Todo lo que necesitas para gestionar tus citas
          </h2>
          <p className="mt-3 text-slate-500">
            Una herramienta pensada para negocios de servicios: peluquerías, barberías, spas, consultorios y más.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 100}>
              <div className="group h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-xl">
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${f.tone} transition-transform duration-300 group-hover:scale-110`}>
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- Cómo funciona ---------------- */}
      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Empieza en 4 pasos</h2>
            <p className="mt-3 text-slate-500">Sin instalaciones ni configuraciones complejas.</p>
          </Reveal>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 110}>
                <div className="relative h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="absolute -top-3 right-5 text-5xl font-black text-slate-100">{i + 1}</span>
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-500 text-white shadow">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <h3 className="relative mt-4 font-semibold text-slate-900">{s.title}</h3>
                  <p className="relative mt-1.5 text-sm text-slate-500">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Planes ---------------- */}
      <PlansSection />

      {/* ---------------- CTA final ---------------- */}
      <section className="px-4 py-20 lg:py-24">
        <Reveal className="mx-auto max-w-5xl">
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-violet-600 px-6 py-16 text-center shadow-2xl">
            <div className="pointer-events-none absolute inset-0 -z-10 opacity-30">
              <div className="absolute -left-10 -top-10 h-64 w-64 rounded-full bg-white/30 blur-3xl animate-blob" />
              <div className="absolute -bottom-10 right-0 h-64 w-64 rounded-full bg-sky-300/40 blur-3xl animate-blob [animation-delay:-6s]" />
            </div>
            <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Empieza a recibir reservas hoy mismo
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-brand-100">
              Crea tu cuenta de empresa gratis y comparte tu enlace en minutos.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/registro">
                <Button size="lg" className="group bg-white text-brand-700 hover:bg-brand-50">
                  Crear mi empresa
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/10"
                >
                  Iniciar sesión
                </Button>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-white">
              <CalendarCheck className="h-4 w-4" />
            </span>
            <span className="font-semibold text-slate-700">Citas Online</span>
          </div>
          <p className="text-sm text-slate-400">Reservas en línea para tu negocio</p>
        </div>
      </footer>
    </div>
  )
}

/** Sección de planes de suscripción (desde la API). */
function PlansSection() {
  const { data: plans, isLoading } = useQuery({ queryKey: ['plans'], queryFn: () => plansApi.list() })

  if (isLoading || !plans || plans.length === 0) return null

  return (
    <section id="planes" className="mx-auto max-w-6xl px-4 py-20 lg:py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
          <Wallet className="h-4 w-4" /> Planes y precios
        </span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Un plan para cada etapa de tu negocio
        </h2>
        <p className="mt-3 text-slate-500">
          Empieza con <span className="font-semibold text-slate-700">7 días de prueba gratis</span>. Sin tarjeta, sin compromiso.
        </p>
      </Reveal>

      <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
        {plans.map((plan, i) => (
          <Reveal key={plan.id} delay={i * 100}>
            <PlanCard plan={plan} />
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function PlanCard({ plan }: { plan: Plan }) {
  const featured = plan.isFeatured
  return (
    <div
      className={cn(
        'relative flex h-full flex-col rounded-2xl border bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl',
        featured ? 'border-brand-300 ring-2 ring-brand-500' : 'border-slate-200',
      )}
    >
      {featured && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-brand-600 to-violet-500 px-3 py-1 text-xs font-semibold text-white shadow">
          Más popular
        </span>
      )}
      <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
      {plan.description && <p className="mt-1 text-sm text-slate-500">{plan.description}</p>}

      <div className="mt-5 flex items-baseline gap-1">
        <span className="text-4xl font-extrabold text-slate-900">
          {formatCurrency(plan.priceMonthly, plan.currency)}
        </span>
        <span className="text-sm text-slate-500">/mes</span>
      </div>

      <ul className="mt-6 space-y-3 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-slate-600">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {f}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-7">
        <Link to="/registro">
          <Button className="w-full" variant={featured ? 'primary' : 'outline'}>
            Empezar prueba de 7 días
          </Button>
        </Link>
      </div>
    </div>
  )
}

/** Vista previa estilizada del producto para el hero. */
function HeroMockup() {
  const days = [
    { d: 'Lun', n: 12 },
    { d: 'Mar', n: 13, active: true },
    { d: 'Mié', n: 14 },
    { d: 'Jue', n: 15 },
    { d: 'Vie', n: 16 },
  ]
  const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']

  return (
    <div className="relative mx-auto max-w-md">
      {/* Tarjeta flotante: ingresos */}
      <div className="animate-float-slow absolute -left-6 top-10 z-20 hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-xl sm:block">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Wallet className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] text-slate-400">Ingresos del mes</p>
            <p className="text-sm font-bold text-slate-900">$ 1.240.000</p>
          </div>
        </div>
      </div>

      {/* Tarjeta flotante: cita confirmada */}
      <div className="animate-float absolute -right-4 bottom-8 z-20 hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-xl sm:block">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">¡Cita confirmada!</p>
            <p className="text-[11px] text-slate-400">Hoy · 09:00</p>
          </div>
        </div>
      </div>

      {/* Ventana principal */}
      <div className="animate-float overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-slate-900/5">
        {/* Barra de navegador */}
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <div className="ml-2 flex flex-1 items-center gap-1 truncate rounded-md bg-white px-2.5 py-1 text-[11px] text-slate-400 ring-1 ring-slate-200">
            <Globe className="h-3 w-3" /> citasonline.app/reservar/tu-negocio
          </div>
        </div>

        {/* Contenido */}
        <div className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-brand-600">Peluquería Bella</p>
              <p className="text-base font-bold text-slate-900">Reserva tu cita</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <CalendarCheck className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
            <span className="text-sm font-medium text-slate-700">Corte de cabello</span>
            <span className="text-sm font-semibold text-brand-700">$ 15.000 · 30 min</span>
          </div>

          <p className="mt-4 mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">Elige el día</p>
          <div className="flex gap-2">
            {days.map((d) => (
              <div
                key={d.n}
                className={`flex w-11 flex-col items-center rounded-lg py-2 text-xs ${
                  d.active ? 'bg-brand-600 text-white' : 'bg-slate-50 text-slate-600'
                }`}
              >
                <span>{d.d}</span>
                <span className="text-sm font-bold">{d.n}</span>
              </div>
            ))}
          </div>

          <p className="mt-4 mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">Horarios</p>
          <div className="grid grid-cols-3 gap-2">
            {slots.map((s, i) => (
              <span
                key={s}
                className={`rounded-lg border px-2 py-1.5 text-center text-sm font-medium ${
                  i === 0
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
