import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2, Clock, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'
import { servicesApi } from '@/api/services'
import type { ServicePayload } from '@/api/services'
import type { Service } from '@/types'
import { getErrorMessage } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'
import { useBusinessCurrency } from '@/hooks/useBusinessCurrency'
import { PageHeader } from '@/components/admin/PageHeader'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'

export function ServicesPage() {
  const queryClient = useQueryClient()
  const currency = useBusinessCurrency()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['services', 'all'],
    queryFn: () => servicesApi.list(true),
  })

  const removeMutation = useMutation({
    mutationFn: (id: number) => servicesApi.remove(id),
    onSuccess: () => {
      toast.success('Servicio eliminado.')
      queryClient.invalidateQueries({ queryKey: ['services'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(service: Service) {
    setEditing(service)
    setModalOpen(true)
  }

  return (
    <div>
      <PageHeader
        title="Servicios"
        description="Gestiona los servicios que ofreces y sus precios."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Nuevo servicio
          </Button>
        }
      />

      {isLoading ? (
        <PageLoader />
      ) : !data || data.length === 0 ? (
        <EmptyState
          title="Aún no hay servicios"
          description="Crea tu primer servicio para empezar a recibir reservas."
          action={<Button onClick={openCreate}>Crear servicio</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((s) => (
            <div key={s.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-slate-900">{s.name}</h3>
                {!s.isActive && <Badge className="bg-slate-200 text-slate-600 ring-slate-300">Inactivo</Badge>}
              </div>
              {s.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{s.description}</p>}
              <div className="mt-4 flex items-center gap-4 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-slate-400" /> {s.durationMinutes} min
                </span>
                <span className="flex items-center gap-1 font-medium text-brand-700">
                  <DollarSign className="h-4 w-4" /> {formatCurrency(s.price, currency)}
                </span>
              </div>
              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                <Button variant="outline" size="sm" onClick={() => openEdit(s)}>
                  <Pencil className="h-3.5 w-3.5" /> Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:bg-rose-50"
                  onClick={() => {
                    if (confirm(`¿Eliminar el servicio "${s.name}"?`)) removeMutation.mutate(s.id)
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Eliminar
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ServiceFormModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  )
}

const schema = z.object({
  name: z.string().min(1, 'Ingrese un nombre'),
  description: z.string().optional(),
  price: z.number({ message: 'Ingrese un precio' }).min(0, 'El precio no puede ser negativo'),
  durationMinutes: z
    .number({ message: 'Ingrese la duración' })
    .int()
    .min(5, 'Mínimo 5 minutos')
    .max(600, 'Máximo 600 minutos'),
  isActive: z.boolean(),
})
type FormValues = z.infer<typeof schema>

function ServiceFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: Service | null
}) {
  const queryClient = useQueryClient()
  const currency = useBusinessCurrency()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', description: '', price: 0, durationMinutes: 30, isActive: true },
  })

  useEffect(() => {
    if (open) {
      reset(
        editing
          ? {
              name: editing.name,
              description: editing.description ?? '',
              price: editing.price,
              durationMinutes: editing.durationMinutes,
              isActive: editing.isActive,
            }
          : { name: '', description: '', price: 0, durationMinutes: 30, isActive: true },
      )
    }
  }, [open, editing, reset])

  const mutation = useMutation({
    mutationFn: (values: ServicePayload) =>
      editing ? servicesApi.update(editing.id, values) : servicesApi.create(values),
    onSuccess: () => {
      toast.success(editing ? 'Servicio actualizado.' : 'Servicio creado.')
      queryClient.invalidateQueries({ queryKey: ['services'] })
      onClose()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar servicio' : 'Nuevo servicio'}>
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
        <Input label="Nombre" error={errors.name?.message} {...register('name')} />
        <Textarea label="Descripción (opcional)" rows={2} {...register('description')} />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={`Precio (${currency})`}
            type="number"
            step="1"
            min="0"
            error={errors.price?.message}
            {...register('price', { valueAsNumber: true })}
          />
          <Input
            label="Duración (min)"
            type="number"
            error={errors.durationMinutes?.message}
            {...register('durationMinutes', { valueAsNumber: true })}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...register('isActive')} />
          Servicio activo (visible para reservar)
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {editing ? 'Guardar cambios' : 'Crear servicio'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
