import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { staffApi } from '@/api/staff'
import type { StaffPayload } from '@/api/staff'
import { servicesApi } from '@/api/services'
import type { StaffMember } from '@/types'
import { getErrorMessage } from '@/lib/api'
import { getInitials } from '@/lib/utils'
import { PageHeader } from '@/components/admin/PageHeader'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'

export function StaffPage() {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<StaffMember | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['staff', 'all'],
    queryFn: () => staffApi.list({ includeInactive: true }),
  })

  const removeMutation = useMutation({
    mutationFn: (id: number) => staffApi.remove(id),
    onSuccess: () => {
      toast.success('Personal eliminado.')
      queryClient.invalidateQueries({ queryKey: ['staff'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  return (
    <div>
      <PageHeader
        title="Personal"
        description="Administra a tu equipo, los servicios que ofrecen y su horario."
        action={
          <Button
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            <Plus className="h-4 w-4" /> Nuevo personal
          </Button>
        }
      />

      {isLoading ? (
        <PageLoader />
      ) : !data || data.length === 0 ? (
        <EmptyState
          title="Aún no hay personal"
          description="Agrega miembros de tu equipo para asignarles citas."
          action={
            <Button
              onClick={() => {
                setEditing(null)
                setModalOpen(true)
              }}
            >
              Agregar personal
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((m) => (
            <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">
                  {getInitials(`${m.firstName} ${m.lastName}`)}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {m.firstName} {m.lastName}
                    </h3>
                    {!m.isActive && <Badge className="bg-slate-200 text-slate-600 ring-slate-300">Inactivo</Badge>}
                  </div>
                  {m.title && <p className="text-sm text-slate-500">{m.title}</p>}
                  <p className="mt-1 text-xs text-slate-400">
                    {m.serviceIds.length} servicio{m.serviceIds.length === 1 ? '' : 's'} asignado
                    {m.serviceIds.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Link to={`/admin/personal/${m.id}`}>
                  <Button variant="outline" size="sm">
                    <CalendarClock className="h-3.5 w-3.5" /> Horario
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditing(m)
                    setModalOpen(true)
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" /> Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:bg-rose-50"
                  onClick={() => {
                    if (confirm(`¿Eliminar a ${m.firstName} ${m.lastName}?`)) removeMutation.mutate(m.id)
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <StaffFormModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  )
}

const schema = z.object({
  firstName: z.string().min(1, 'Ingrese el nombre'),
  lastName: z.string().min(1, 'Ingrese el apellido'),
  title: z.string().optional(),
  email: z.string().email('Correo no válido').optional().or(z.literal('')),
  phone: z.string().optional(),
  isActive: z.boolean(),
})
type FormValues = z.infer<typeof schema>

function StaffFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: StaffMember | null
}) {
  const queryClient = useQueryClient()
  const [serviceIds, setServiceIds] = useState<number[]>([])

  const servicesQuery = useQuery({ queryKey: ['services'], queryFn: () => servicesApi.list() })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', title: '', email: '', phone: '', isActive: true },
  })

  useEffect(() => {
    if (open) {
      setServiceIds(editing?.serviceIds ?? [])
      reset(
        editing
          ? {
              firstName: editing.firstName,
              lastName: editing.lastName,
              title: editing.title ?? '',
              email: editing.email ?? '',
              phone: editing.phone ?? '',
              isActive: editing.isActive,
            }
          : { firstName: '', lastName: '', title: '', email: '', phone: '', isActive: true },
      )
    }
  }, [open, editing, reset])

  const mutation = useMutation({
    mutationFn: (values: StaffPayload) =>
      editing ? staffApi.update(editing.id, values) : staffApi.create(values),
    onSuccess: () => {
      toast.success(editing ? 'Personal actualizado.' : 'Personal creado.')
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      onClose()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  function toggleService(id: number) {
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function onSubmit(values: FormValues) {
    mutation.mutate({
      firstName: values.firstName,
      lastName: values.lastName,
      title: values.title || null,
      email: values.email || null,
      phone: values.phone || null,
      isActive: values.isActive,
      serviceIds,
    })
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar personal' : 'Nuevo personal'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="Nombre" error={errors.firstName?.message} {...register('firstName')} />
          <Input label="Apellido" error={errors.lastName?.message} {...register('lastName')} />
        </div>
        <Input label="Cargo / especialidad" placeholder="Ej. Estilista" {...register('title')} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Correo (opcional)" type="email" error={errors.email?.message} {...register('email')} />
          <Input label="Teléfono (opcional)" {...register('phone')} />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Servicios que ofrece</p>
          <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 p-3">
            {servicesQuery.data && servicesQuery.data.length > 0 ? (
              servicesQuery.data.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300"
                    checked={serviceIds.includes(s.id)}
                    onChange={() => toggleService(s.id)}
                  />
                  {s.name}
                </label>
              ))
            ) : (
              <p className="text-sm text-slate-400">No hay servicios. Crea servicios primero.</p>
            )}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...register('isActive')} />
          Activo
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {editing ? 'Guardar cambios' : 'Crear'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
