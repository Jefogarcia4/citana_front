import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { clientsApi } from '@/api/clients'
import type { ClientPayload } from '@/api/clients'
import type { Client } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/admin/PageHeader'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'

export function ClientsPage() {
  const queryClient = useQueryClient()
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['clients', search, page],
    queryFn: () => clientsApi.list({ search: search || undefined, page, pageSize: 10 }),
  })

  const removeMutation = useMutation({
    mutationFn: (id: number) => clientsApi.remove(id),
    onSuccess: () => {
      toast.success('Cliente eliminado.')
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Consulta y administra la información de tus clientes."
        action={
          <Button
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            <Plus className="h-4 w-4" /> Nuevo cliente
          </Button>
        }
      />

      <div className="mb-4 relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          placeholder="Buscar por nombre, correo o teléfono…"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/60"
        />
      </div>

      {isLoading ? (
        <PageLoader />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="Sin clientes" description="No se encontraron clientes con esos criterios." />
      ) : (
        <>
          {/* Tarjetas (móvil) */}
          <div className="space-y-3 md:hidden">
            {data.items.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">
                      {c.firstName} {c.lastName}
                    </p>
                    <p className="truncate text-sm text-slate-600">{c.email}</p>
                    {c.phone && <p className="text-xs text-slate-400">{c.phone}</p>}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => {
                        setEditing(c)
                        setModalOpen(true)
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar a ${c.firstName} ${c.lastName}?`)) removeMutation.mutate(c.id)
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Eliminar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  {c.hasAccount ? (
                    <Badge className="bg-emerald-100 text-emerald-700 ring-emerald-200">Registrado</Badge>
                  ) : (
                    <Badge className="bg-slate-100 text-slate-600 ring-slate-200">Invitado</Badge>
                  )}
                  <span className="text-xs text-slate-500">{formatDate(c.createdAt, 'd MMM yyyy')}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Tabla (escritorio) */}
          <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Contacto</th>
                  <th className="px-4 py-3 font-medium">Cuenta</th>
                  <th className="px-4 py-3 font-medium">Alta</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {c.firstName} {c.lastName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{c.email}</div>
                      {c.phone && <div className="text-xs text-slate-400">{c.phone}</div>}
                    </td>
                    <td className="px-4 py-3">
                      {c.hasAccount ? (
                        <Badge className="bg-emerald-100 text-emerald-700 ring-emerald-200">Registrado</Badge>
                      ) : (
                        <Badge className="bg-slate-100 text-slate-600 ring-slate-200">Invitado</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(c.createdAt, 'd MMM yyyy')}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditing(c)
                            setModalOpen(true)
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => {
                              if (confirm(`¿Eliminar a ${c.firstName} ${c.lastName}?`)) removeMutation.mutate(c.id)
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
            <span>
              {data.totalCount} cliente{data.totalCount === 1 ? '' : 's'}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={!data.hasPreviousPage} onClick={() => setPage((p) => p - 1)}>
                Anterior
              </Button>
              <span>
                Página {data.page} de {data.totalPages || 1}
              </span>
              <Button variant="outline" size="sm" disabled={!data.hasNextPage} onClick={() => setPage((p) => p + 1)}>
                Siguiente
              </Button>
            </div>
          </div>
        </>
      )}

      <ClientFormModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  )
}

const schema = z.object({
  firstName: z.string().min(1, 'Ingrese el nombre'),
  lastName: z.string().min(1, 'Ingrese el apellido'),
  email: z.string().email('Correo no válido'),
  phone: z.string().optional(),
  notes: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

function ClientFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: Client | null
}) {
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', notes: '' },
  })

  useEffect(() => {
    if (open) {
      reset(
        editing
          ? {
              firstName: editing.firstName,
              lastName: editing.lastName,
              email: editing.email,
              phone: editing.phone ?? '',
              notes: editing.notes ?? '',
            }
          : { firstName: '', lastName: '', email: '', phone: '', notes: '' },
      )
    }
  }, [open, editing, reset])

  const mutation = useMutation({
    mutationFn: (values: ClientPayload) =>
      editing ? clientsApi.update(editing.id, values) : clientsApi.create(values),
    onSuccess: () => {
      toast.success(editing ? 'Cliente actualizado.' : 'Cliente creado.')
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      onClose()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  function onSubmit(values: FormValues) {
    mutation.mutate({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      phone: values.phone || null,
      notes: values.notes || null,
    })
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar cliente' : 'Nuevo cliente'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="Nombre" error={errors.firstName?.message} {...register('firstName')} />
          <Input label="Apellido" error={errors.lastName?.message} {...register('lastName')} />
        </div>
        <Input label="Correo" type="email" error={errors.email?.message} {...register('email')} />
        <Input label="Teléfono (opcional)" {...register('phone')} />
        <Textarea label="Notas (opcional)" rows={2} {...register('notes')} />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {editing ? 'Guardar cambios' : 'Crear cliente'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
