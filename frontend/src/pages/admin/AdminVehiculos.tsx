import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import { vehiculosApi } from '@/api/vehiculos'
import { EstadoBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import type { Vehiculo, VehiculoEstado } from '@/types'

type Filtro = 'todos' | 'pendientes' | 'activos' | 'rechazados'

export function AdminVehiculos() {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [busqueda, setBusqueda] = useState('')
  const [rechazarId, setRechazarId] = useState<number | null>(null)
  const [motivoRechazo, setMotivoRechazo] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () =>
    adminApi.todosVehiculos()
      .then((r) => setVehiculos(r.vehiculos ?? r ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  const filtrados = vehiculos
    .filter((v) => {
      if (filtro === 'pendientes')  return v.activo === 0
      if (filtro === 'activos')     return v.activo === 1
      if (filtro === 'rechazados')  return v.activo === -1
      return true
    })
    .filter((v) =>
      !busqueda ||
      v.placa.toLowerCase().includes(busqueda.toLowerCase()) ||
      (v.proveedor ?? '').toLowerCase().includes(busqueda.toLowerCase()),
    )

  const handleActivar = async (id: number) => {
    await vehiculosApi.activar(id)
    load()
  }

  const handleDesactivar = async (id: number) => {
    await vehiculosApi.desactivar(id)
    load()
  }

  const handleRechazar = async () => {
    if (!rechazarId || !motivoRechazo.trim()) return
    setSaving(true)
    try {
      await vehiculosApi.rechazar(rechazarId, motivoRechazo)
      setRechazarId(null)
      setMotivoRechazo('')
      load()
    } finally { setSaving(false) }
  }

  if (loading) return <PageLoader />

  const counts: Record<Filtro, number> = {
    todos:      vehiculos.length,
    pendientes: vehiculos.filter((v) => v.activo === 0).length,
    activos:    vehiculos.filter((v) => v.activo === 1).length,
    rechazados: vehiculos.filter((v) => v.activo === -1).length,
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-gray-900">Gestión de vehículos</h1>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border border-gray-200 bg-white p-1">
          {(['todos', 'pendientes', 'activos', 'rechazados'] as Filtro[]).map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={[
                'rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors',
                filtro === f ? 'bg-primary-500 text-white' : 'text-gray-600 hover:text-gray-900',
              ].join(' ')}
            >
              {f} ({counts[f]})
            </button>
          ))}
        </div>
        <Input
          placeholder="Buscar placa o proveedor..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-64"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Placa</th>
                <th className="px-4 py-3">Proveedor</th>
                <th className="px-4 py-3">Marca / Año</th>
                <th className="px-4 py-3">SOAT</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    Sin vehículos en esta vista.
                  </td>
                </tr>
              )}
              {filtrados.map((v) => (
                <VehiculoRow
                  key={v.id}
                  vehiculo={v}
                  onActivar={() => handleActivar(v.id)}
                  onDesactivar={() => handleDesactivar(v.id)}
                  onRechazar={() => setRechazarId(v.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rechazar modal */}
      <Modal
        open={rechazarId !== null}
        onClose={() => setRechazarId(null)}
        title="Rechazar vehículo"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Motivo de rechazo *"
            placeholder="Ej: Documentación incompleta"
            value={motivoRechazo}
            onChange={(e) => setMotivoRechazo(e.target.value)}
          />
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setRechazarId(null)}>Cancelar</Button>
            <Button variant="danger" onClick={handleRechazar} loading={saving} disabled={!motivoRechazo.trim()}>
              Rechazar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

interface RowProps {
  vehiculo: Vehiculo
  onActivar: () => void
  onDesactivar: () => void
  onRechazar: () => void
}

function VehiculoRow({ vehiculo: v, onActivar, onDesactivar, onRechazar }: RowProps) {
  const soatVencido = v.soat ? new Date(v.soat) < new Date() : false

  return (
    <tr className="hover:bg-gray-50/50">
      <td className="px-4 py-3 font-medium text-gray-900">{v.placa}</td>
      <td className="px-4 py-3 text-gray-600">{v.proveedor ?? '—'}</td>
      <td className="px-4 py-3 text-gray-600">
        {v.marca ?? '—'} {v.modelo ? `(${v.modelo})` : ''}
      </td>
      <td className="px-4 py-3">
        {v.soat ? (
          <span className={soatVencido ? 'text-red-500' : 'text-gray-600'}>
            {v.soat}{soatVencido ? ' ⚠' : ''}
          </span>
        ) : '—'}
      </td>
      <td className="px-4 py-3">
        <EstadoBadge estado={v.activo as VehiculoEstado} />
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-1">
          {v.activo !== 1  && <Button size="sm" variant="success" onClick={onActivar}>Aprobar</Button>}
          {v.activo === 1  && <Button size="sm" variant="secondary" onClick={onDesactivar}>Desactivar</Button>}
          {v.activo !== -1 && <Button size="sm" variant="danger" onClick={onRechazar}>Rechazar</Button>}
        </div>
      </td>
    </tr>
  )
}
