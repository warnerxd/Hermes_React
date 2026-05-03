import { api } from './client'
import type { CrearProveedorRequest } from '@/types'

export const proveedoresApi = {
  listar: () =>
    api.get('/proveedores').then((r) => r.data),

  obtener: (id: number) =>
    api.get(`/proveedores/${id}`).then((r) => r.data),

  crear: (data: CrearProveedorRequest) =>
    api.post('/proveedores', data).then((r) => r.data),

  actualizar: (id: number, data: CrearProveedorRequest) =>
    api.put(`/proveedores/${id}`, data).then((r) => r.data),

  eliminar: (id: number) =>
    api.delete(`/proveedores/${id}`).then((r) => r.data),
}
