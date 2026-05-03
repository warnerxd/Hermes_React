import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { historialApi } from '@/api/historial'
import { vehiculosApi } from '@/api/vehiculos'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { isApiError, type HistorialVehiculo, type Vehiculo } from '@/types'

const MESES = ['','Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
const PDF_TIPOS = [
  { key: 'preoperacional', label: 'Preoperacional' },
  { key: 'mantenimiento', label: 'Mantenimiento' },
  { key: 'mantenimiento_correctivo', label: 'Correctivo' },
]

export function VehiculoHistory() {
  const { vehiculoId } = useParams<{ vehiculoId: string }>()
  const [vehiculo, setVehiculo] = useState<Vehiculo | null>(null)
  const [historial, setHistorial] = useState<HistorialVehiculo[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [mes, setMes] = useState('')
  const [año, setAño] = useState(String(new Date().getFullYear()))
  const [descripcion, setDescripcion] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const id = Number(vehiculoId)

  const loadHistorial = () =>
    historialApi.listar(id)
      .then((r) => setHistorial(r.historial ?? r ?? []))
      .catch(() => {})

  useEffect(() => {
    Promise.all([
      vehiculosApi.listar(0).catch(() => null),
      loadHistorial(),
    ]).finally(() => setLoading(false))
  }, [id])

  const handleCrear = async () => {
    if (!mes || !año) { setError('Mes y año son requeridos'); return }
    setSaving(true); setError('')
    try {
      const res = await historialApi.crear(id, { mes: Number(mes), año: Number(año), descripcion: descripcion || undefined })
      if (isApiError(res)) { setError(res.error); return }
      await loadHistorial()
      setModalOpen(false)
      setMes(''); setAño(String(new Date().getFullYear())); setDescripcion('')
    } catch { setError('Error de conexión') }
    finally { setSaving(false) }
  }

  const handleEliminar = async (historialId: number) => {
    if (!confirm('¿Eliminar este registro?')) return
    await historialApi.eliminar(historialId)
    await loadHistorial()
  }

  const handleSubirPdf = async (historialId: number, tipo: string, file: File) => {
    await historialApi.subirPdf(historialId, tipo, file)
    await loadHistorial()
  }

  if (loading) return <PageLoader />

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard" className="text-sm text-primary-500 hover:underline">← Volver</Link>
          <h1 className="text-2xl font-bold text-gray-900">
            Historial {vehiculo ? `— ${vehiculo.placa}` : `#${id}`}
          </h1>
        </div>
        <Button onClick={() => setModalOpen(true)}>+ Nuevo registro</Button>
      </div>

      {historial.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
          <p className="text-gray-400">Sin registros de historial aún.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {historial.map((h) => (
            <div key={h.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-gray-900">
                    {MESES[h.mes]} {h.año}
                  </p>
                  {h.descripcion && <p className="text-sm text-gray-500">{h.descripcion}</p>}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEliminar(h.id)}
                  className="text-red-400 hover:text-red-600"
                >
                  Eliminar
                </Button>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {PDF_TIPOS.map(({ key, label }) => {
                  const pdfKey = `pdf_${key}` as keyof HistorialVehiculo
                  const pdfUrl = h[pdfKey] as string | null
                  return (
                    <div key={key} className="flex flex-col gap-1">
                      <p className="text-xs font-medium text-gray-600">{label}</p>
                      {pdfUrl ? (
                        <a
                          href={`/uploads/${pdfUrl.split('/').pop()}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-blue-50 px-2 py-1 text-xs text-blue-600 hover:bg-blue-100"
                        >
                          Ver PDF
                        </a>
                      ) : (
                        <label className="cursor-pointer rounded-lg border border-dashed border-gray-200 px-2 py-1 text-xs text-gray-400 hover:border-primary-400 hover:text-primary-500">
                          Subir PDF
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) handleSubirPdf(h.id, key, file)
                            }}
                          />
                        </label>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nuevo registro mensual">
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Mes *</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                value={mes}
                onChange={(e) => setMes(e.target.value)}
              >
                <option value="">Seleccionar...</option>
                {MESES.slice(1).map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <Input
              label="Año *"
              type="number"
              value={año}
              onChange={(e) => setAño(e.target.value)}
            />
          </div>
          <Input
            label="Descripción"
            placeholder="Observaciones del mes..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleCrear} loading={saving}>Crear</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
