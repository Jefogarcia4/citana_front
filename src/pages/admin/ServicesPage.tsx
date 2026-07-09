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
import { formatServiceDuration, formatServicePrice } from '@/lib/utils'
import { useBusinessCurrency } from '@/hooks/useBusinessCurrency'
import { PageHeader } from '@/components/admin/PageHeader'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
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
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-slate-400" /> {formatServiceDuration(s.durationMinutes, s.durationUnit)}
                </span>
                <span className="flex items-center gap-1 font-medium text-brand-700">
                  <DollarSign className="h-4 w-4" /> {formatServicePrice(s, currency)}
                  {s.priceType === 'Range' && <span className="text-xs font-normal text-slate-400">(rango)</span>}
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

const schema = z
  .object({
    name: z.string().min(1, 'Ingrese un nombre'),
    description: z.string().optional(),
    priceType: z.enum(['Fixed', 'Range']),
    price: z.number({ message: 'Ingrese un precio' }).gt(0, 'El precio debe ser mayor a 0'),
    priceMax: z.number().optional(),
    durationValue: z.number({ message: 'Ingrese la duración' }).gt(0, 'Ingrese la duración'),
    durationUnit: z.enum(['Minutes', 'Hours']),
    isActive: z.boolean(),
  })
  .refine((d) => d.priceType !== 'Range' || (d.priceMax != null && !Number.isNaN(d.priceMax) && d.priceMax > d.price), {
    message: 'El máximo debe ser mayor al mínimo',
    path: ['priceMax'],
  })
  .refine(
    (d) => {
      const mins = d.durationUnit === 'Hours' ? d.durationValue * 60 : d.durationValue
      return mins >= 5 && mins <= 600
    },
    { message: 'La duración debe estar entre 5 min y 10 h', path: ['durationValue'] },
  )
type FormValues = z.infer<typeof schema>

const DEFAULTS: FormValues = {
  name: '',
  description: '',
  priceType: 'Fixed',
  price: 0,
  priceMax: undefined,
  durationValue: 30,
  durationUnit: 'Minutes',
  isActive: true,
}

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
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
  })

  const priceType = watch('priceType')
  const durationUnit = watch('durationUnit')

  useEffect(() => {
    if (open) {
      reset(
        editing
          ? {
              name: editing.name,
              description: editing.description ?? '',
              priceType: editing.priceType,
              price: editing.price,
              priceMax: editing.priceMax ?? undefined,
              durationValue:
                editing.durationUnit === 'Hours' ? editing.durationMinutes / 60 : editing.durationMinutes,
              durationUnit: editing.durationUnit,
              isActive: editing.isActive,
            }
          : DEFAULTS,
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

  function onSubmit(values: FormValues) {
    const durationMinutes =
      values.durationUnit === 'Hours' ? Math.round(values.durationValue * 60) : Math.round(values.durationValue)
    mutation.mutate({
      name: values.name,
      description: values.description || null,
      priceType: values.priceType,
      price: values.price,
      priceMax: values.priceType === 'Range' ? values.priceMax ?? null : null,
      durationMinutes,
      durationUnit: values.durationUnit,
      isActive: values.isActive,
    })
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar servicio' : 'Nuevo servicio'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Nombre" error={errors.name?.message} {...register('name')} />
        <Textarea label="Descripción (opcional)" rows={2} {...register('description')} />

        {/* Precio: fijo o rango */}
        <div className="space-y-3 rounded-lg border border-slate-200 p-3">
          <Select label="Tipo de precio" {...register('priceType')}>
            <option value="Fixed">Precio fijo</option>
            <option value="Range">Rango de precios</option>
          </Select>
          {priceType === 'Range' ? (
            <div className="grid grid-cols-2 gap-3">
              <Input
                label={`Mínimo (${currency})`}
                type="number"
                step="1"
                min="0"
                error={errors.price?.message}
                {...register('price', { valueAsNumber: true })}
              />
              <Input
                label={`Máximo (${currency})`}
                type="number"
                step="1"
                min="0"
                error={errors.priceMax?.message}
                {...register('priceMax', { valueAsNumber: true })}
              />
            </div>
          ) : (
            <Input
              label={`Precio (${currency})`}
              type="number"
              step="1"
              min="0"
              error={errors.price?.message}
              {...register('price', { valueAsNumber: true })}
            />
          )}
        </div>

        {/* Duración: valor + unidad */}
        <div>
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <Input
              label="Duración"
              type="number"
              step={durationUnit === 'Hours' ? '0.25' : '5'}
              min="0"
              error={errors.durationValue?.message}
              {...register('durationValue', { valueAsNumber: true })}
            />
            <Select label="Unidad" {...register('durationUnit')}>
              <option value="Minutes">Minutos</option>
              <option value="Hours">Horas</option>
            </Select>
          </div>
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
