import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '@/api/admin'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { Button } from '@/components/ui/Button'
import type { EstadisticasAdmin, AlertaSoat, AlertaPreoperacional } from '@/types'

export function AdminDashboard() {
  const [stats, setStats] = useState<EstadisticasAdmin | null>(null)
  const [soatAlertas, setSoatAlertas] = useState<AlertaSoat[]>([])
  const [preопAlertas, setPreopAlertas] = useState<AlertaPreoperacional[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      adminApi.estadisticas().then(setStats).catch(() => {}),
      adminApi.alertasSoat().then((r) => setSoatAlertas(r.alertas ?? r ?? [])).catch(() => {}),
      adminApi.alertasPreoperacional().then((r) => setPreopAlertas(r.alertas ?? r ?? [])).catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [])

  const handleDescargarExcel = async () => {
    try {
      const blob = await adminApi.reporteExcel()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `hermes_reporte_${new Date().toISOString().split('T')[0]}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } catch { alert('Error al descargar el reporte') }
  }

  if (loading) return <PageLoader />

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Panel de administración</h1>
          <p className="text-gray-500">Gestión general de la flota</p>
        </div>
        <Button variant="secondary" onClick={handleDescargarExcel}>
          Exportar Excel
        </Button>
      </div>

      {/* Stats grid */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Total',       value: stats.total_vehiculos,    color: 'bg-blue-50 text-blue-700' },
            { label: 'Activos',     value: stats.vehiculos_activos,  color: 'bg-green-50 text-green-700' },
            { label: 'Pendientes',  value: stats.vehiculos_pendientes, color: 'bg-yellow-50 text-yellow-700' },
            { label: 'Rechazados',  value: stats.vehiculos_rechazados, color: 'bg-red-50 text-red-700' },
            { label: 'Alertas SOAT',value: stats.alertas_soat,       color: 'bg-orange-50 text-orange-700' },
            { label: 'Sin Preop.',  value: stats.alertas_preoperacional, color: 'bg-purple-50 text-purple-700' },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="text-xs font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Quick links */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/admin/vehiculos" className="group">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 transition-shadow hover:shadow-md">
            <h3 className="font-semibold text-gray-900 group-hover:text-primary-500">Gestión de vehículos</h3>
            <p className="mt-1 text-sm text-gray-500">Aprobar, rechazar y gestionar toda la flota</p>
          </div>
        </Link>
        <Link to="/admin/proveedores" className="group">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 transition-shadow hover:shadow-md">
            <h3 className="font-semibold text-gray-900 group-hover:text-primary-500">Proveedores</h3>
            <p className="mt-1 text-sm text-gray-500">Administrar proveedores de transporte</p>
          </div>
        </Link>
      </div>

      {/* Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* SOAT alerts */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <h3 className="font-semibold text-orange-700">Alertas SOAT / Tecnomecánica</h3>
          {soatAlertas.length === 0 ? (
            <p className="mt-3 text-sm text-gray-400">Sin alertas.</p>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              {soatAlertas.slice(0, 8).map((a) => (
                <div key={a.vehiculo_id} className="flex items-center justify-between rounded-lg bg-orange-50 px-3 py-2">
                  <span className="font-medium text-orange-800">{a.placa}</span>
                  <div className="text-right text-xs text-orange-600">
                    {a.soat && <p>SOAT: {a.soat}</p>}
                    {a.tecnomecanica && <p>Tecno: {a.tecnomecanica}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Preoperacional alerts */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <h3 className="font-semibold text-purple-700">Sin preoperacional reciente</h3>
          {preопAlertas.length === 0 ? (
            <p className="mt-3 text-sm text-gray-400">Sin alertas.</p>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              {preопAlertas.slice(0, 8).map((a) => (
                <div key={a.vehiculo_id} className="flex items-center justify-between rounded-lg bg-purple-50 px-3 py-2">
                  <span className="font-medium text-purple-800">{a.placa}</span>
                  <span className="text-xs text-purple-600">
                    {a.ultimo_preoperacional ?? 'Nunca'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
