import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { Store } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage } from '@/lib/api'
import { CURRENCIES } from '@/lib/constants'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'

const schema = z.object({
  establishmentName: z.string().min(1, 'Ingrese el nombre del establecimiento'),
  firstName: z.string().min(1, 'Ingrese su nombre'),
  lastName: z.string().min(1, 'Ingrese su apellido'),
  email: z.string().email('Correo no válido'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  currency: z.string().min(1, 'Seleccione una moneda'),
})

type FormValues = z.infer<typeof schema>

export function RegisterBusinessPage() {
  const { registerBusiness } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { currency: 'COP' } })

  async function onSubmit(values: FormValues) {
    try {
      await registerBusiness(values)
      toast.success('¡Tu empresa fue creada!')
      navigate('/admin', { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err, 'No se pudo crear la empresa.'))
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Store className="h-6 w-6" />
          </span>
          <span className="text-xl font-bold text-slate-900">Citas Online</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Crea tu empresa</h1>
          <p className="mt-1 text-sm text-slate-500">
            Registra tu establecimiento y obtén tu enlace de reservas para compartir con tus clientes.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <Input
              label="Nombre del establecimiento"
              placeholder="Ej. Peluquería Bella"
              error={errors.establishmentName?.message}
              {...register('establishmentName')}
            />
            <Select label="Moneda" error={errors.currency?.message} {...register('currency')}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Tu nombre" error={errors.firstName?.message} {...register('firstName')} />
              <Input label="Tu apellido" error={errors.lastName?.message} {...register('lastName')} />
            </div>
            <Input
              label="Correo electrónico"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input label="Teléfono (opcional)" {...register('phone')} />
            <Input
              label="Contraseña"
              type="password"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Crear empresa
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
