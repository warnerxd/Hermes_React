import { api } from './client'
import type { CrearVehiculoRequest, ActualizarVehiculoRequest } from '@/types'

export const vehiculosApi = {
  crear: (usuarioId: number, data: CrearVehiculoRequest) =>
    api.post(`/vehiculos?usuario_id=${usuarioId}`, data).then((r) => r.data),

  listar: (usuarioId: number) =>
    api.get(`/vehiculos/${usuarioId}`).then((r) => r.data),

  actualizar: (vehiculoId: number, data: ActualizarVehiculoRequest) =>
    api.put(`/vehiculos/${vehiculoId}`, data).then((r) => r.data),

  eliminar: (vehiculoId: number) =>
    api.delete(`/vehiculos/${vehiculoId}`).then((r) => r.data),

  activar: (vehiculoId: number) =>
    api.put(`/vehiculos/${vehiculoId}/activar`).then((r) => r.data),

  desactivar: (vehiculoId: number) =>
    api.put(`/vehiculos/${vehiculoId}/desactivar`).then((r) => r.data),

  rechazar: (vehiculoId: number, motivo: string) =>
    api.put(`/vehiculos/${vehiculoId}/rechazar`, { motivo }).then((r) => r.data),

  historialEstado: (vehiculoId: number) =>
    api.get(`/vehiculos/${vehiculoId}/historial-estado`).then((r) => r.data),

  subirPdf: (vehiculoId: number, tipo: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/vehiculos/${vehiculoId}/upload-pdf?tipo=${tipo}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },
}
