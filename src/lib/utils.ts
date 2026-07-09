import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { twMerge } from 'tailwind-merge'

/**
 * Une clases y resuelve conflictos de Tailwind: la última clase gana.
 * Así los overrides pasados por `className` reemplazan a los del variante.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(' '))
}

/** Locale asociado a cada moneda soportada, para un formato correcto. */
const CURRENCY_LOCALES: Record<string, string> = {
  COP: 'es-CO',
  CLP: 'es-CL',
}

/** Formatea un importe según la moneda del negocio (COP, CLP, …). */
export function formatCurrency(value: number, currency = 'COP'): string {
  const code = (currency || 'COP').toUpperCase()
  const locale = CURRENCY_LOCALES[code] ?? 'es-CO'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    maximumFractionDigits: 0, // COP y CLP no usan decimales
  }).format(value)
}

export function formatDate(iso: string, pattern = "d 'de' MMMM 'de' yyyy"): string {
  return format(parseISO(iso), pattern, { locale: es })
}

export function formatTime(iso: string): string {
  return format(parseISO(iso), 'HH:mm')
}

export function formatDateTime(iso: string): string {
  return format(parseISO(iso), "d MMM yyyy, HH:mm", { locale: es })
}

/** Devuelve "yyyy-MM-dd" a partir de un Date (para enviar a la API). */
export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
export const DAY_NAMES_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('')
}
