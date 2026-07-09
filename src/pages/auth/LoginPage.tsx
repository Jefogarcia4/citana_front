import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CalendarCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const schema = z.object({
  email: z.string().email('Correo no válido'),
  password: z.string().min(1, 'Ingrese su contraseña'),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    try {
      const user = await login(values)
      toast.success(`¡Bienvenido, ${user.firstName}!`)
      if (from) navigate(from, { replace: true })
      else navigate(user.role === 'Client' ? '/mis-citas' : '/admin', { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err, 'No se pudo iniciar sesión.'))
    }
  }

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
          <h1 className="text-2xl font-bold text-slate-900">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-slate-500">Accede a tu cuenta para gestionar tus citas.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <Input
              label="Correo electrónico"
              type="email"
              autoComplete="email"
              placeholder="tucorreo@ejemplo.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Contraseña"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Entrar
            </Button>
          </form>

          <div className="mt-6 space-y-1 text-center text-sm text-slate-500">
            <p>
              ¿Tienes un negocio?{' '}
              <Link to="/registro" className="font-medium text-brand-600 hover:text-brand-700">
                Crea tu empresa
              </Link>
            </p>
            <p>
              ¿Eres cliente?{' '}
              <Link to="/crear-cuenta" className="font-medium text-brand-600 hover:text-brand-700">
                Crea tu cuenta
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
