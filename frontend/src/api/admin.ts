import { api } from './client'
import type { CrearUsuarioAdminRequest } from '@/types'

export const adminApi = {
  todosVehiculos: () =>
    api.get('/admin/todos-vehiculos').then((r) => r.data),

  vehiculosPendientes: () =>
    api.get('/vehiculos-pendientes').then((r) => r.data),

  estadisticas: () =>
    api.get('/admin/estadisticas').then((r) => r.data),

  alertasSoat: () =>
    api.get('/admin/soat-alertas').then((r) => r.data),

  alertasPreoperacional: () =>
    api.get('/admin/preoperacional-alertas').then((r) => r.data),

  auditoria: () =>
    api.get('/admin/auditoria').then((r) => r.data),

  reporteExcel: () =>
    api.get('/admin/reporte-vehiculos', { responseType: 'blob' }).then((r) => r.data),

  crearUsuario: (data: CrearUsuarioAdminRequest) =>
    api.post('/admin/crear-usuario', data).then((r) => r.data),
}
