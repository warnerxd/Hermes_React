import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { vehiculosApi } from '@/api/vehiculos'
import { EstadoBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import type { Vehiculo } from '@/types'

export function Dashboard() {
  const { user } = useAuthStore()
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    vehiculosApi.listar(user.id)
      .then((r) => setVehiculos(r.vehiculos ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  if (loading) return <PageLoader />

  const activos   = vehiculos.filter((v) => v.activo === 1).length
  const pendientes = vehiculos.filter((v) => v.activo === 0).length
  const rechazados = vehiculos.filter((v) => v.activo === -1).length

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Hola, {user?.nombre ?? user?.email}
          </h1>
          <p className="text-gray-500">Gestiona tu flota vehicular</p>
        </div>
        <Link to="/vehiculos/nuevo">
          <Button>+ Registrar vehículo</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total', value: vehiculos.length, color: 'bg-blue-50 text-blue-700' },
          { label: 'Activos', value: activos, color: 'bg-green-50 text-green-700' },
          { label: 'Pendientes', value: pendientes, color: 'bg-yellow-50 text-yellow-700' },
          { label: 'Rechazados', value: rechazados, color: 'bg-red-50 text-red-700' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="text-sm font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Vehicle list */}
      {vehiculos.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
          <p className="text-gray-400">Aún no tienes vehículos registrados.</p>
          <Link to="/vehiculos/nuevo">
            <Button className="mt-4" variant="secondary">Registrar primer vehículo</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehiculos.map((v) => (
            <VehiculoCard key={v.id} vehiculo={v} />
          ))}
        </div>
      )}
    </div>
  )
}

function VehiculoCard({ vehiculo: v }: { vehiculo: Vehiculo }) {
  const soatVencido = v.soat ? new Date(v.soat) < new Date() : false
  const tecnoVencida = v.tecnomecanica ? new Date(v.tecnomecanica) < new Date() : false

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-lg font-bold text-gray-900">{v.placa}</p>
          <p className="text-sm text-gray-500">
            {v.marca} {v.modelo} · {v.tonelaje}
          </p>
        </div>
        <EstadoBadge estado={v.activo} />
      </div>

      {v.motivo_rechazo && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
          {v.motivo_rechazo}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {soatVencido && (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-600">SOAT vencido</span>
        )}
        {tecnoVencida && (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-600">Tecnomecánica vencida</span>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <Link to={`/vehiculos/${v.id}/historial`} className="flex-1">
          <Button variant="secondary" size="sm" className="w-full">Historial</Button>
        </Link>
      </div>
    </div>
  )
}
