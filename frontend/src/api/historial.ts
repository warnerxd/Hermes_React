import { api } from './client'
import type { CrearHistorialRequest } from '@/types'

export const historialApi = {
  listar: (vehiculoId: number) =>
    api.get(`/historial-vehiculos/${vehiculoId}`).then((r) => r.data),

  crear: (vehiculoId: number, data: CrearHistorialRequest) =>
    api.post(`/historial-vehiculos?vehiculo_id=${vehiculoId}`, data).then((r) => r.data),

  actualizar: (historialId: number, data: Partial<CrearHistorialRequest>) =>
    api.put(`/historial-vehiculos/${historialId}`, data).then((r) => r.data),

  eliminar: (historialId: number) =>
    api.delete(`/historial-vehiculos/${historialId}`).then((r) => r.data),

  subirPdf: (historialId: number, tipo: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/historial-vehiculos/${historialId}/upload-pdf?tipo=${tipo}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },

  eliminarPdf: (historialId: number, tipo: string) =>
    api.delete(`/historial-vehiculos/${historialId}/delete-pdf?tipo=${tipo}`).then((r) => r.data),
}
