import type { VehiculoEstado } from '@/types'

interface BadgeProps {
  estado: VehiculoEstado
}

const config: Record<VehiculoEstado, { label: string; className: string }> = {
  1:  { label: 'Activo',     className: 'bg-green-100 text-green-700 border-green-200' },
  0:  { label: 'Pendiente',  className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  '-1': { label: 'Rechazado', className: 'bg-red-100 text-red-700 border-red-200' },
}

export function EstadoBadge({ estado }: BadgeProps) {
  const c = config[estado] ?? config[0]
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${c.className}`}>
      {c.label}
    </span>
  )
}

interface GenericBadgeProps {
  label: string
  color?: 'green' | 'yellow' | 'red' | 'blue' | 'gray'
}

const colorMap: Record<string, string> = {
  green:  'bg-green-100 text-green-700 border-green-200',
  yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  red:    'bg-red-100 text-red-700 border-red-200',
  blue:   'bg-blue-100 text-blue-700 border-blue-200',
  gray:   'bg-gray-100 text-gray-600 border-gray-200',
}

export function Badge({ label, color = 'gray' }: GenericBadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${colorMap[color]}`}>
      {label}
    </span>
  )
}
