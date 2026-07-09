import { useQuery } from '@tanstack/react-query'
import { businessesApi } from '@/api/businesses'

/** Moneda de la empresa del usuario autenticado (para el panel). Por defecto COP. */
export function useBusinessCurrency(): string {
  const { data } = useQuery({ queryKey: ['business-current'], queryFn: () => businessesApi.current() })
  return data?.currency ?? 'COP'
}
