import { api } from './client'
import type { CrearPreoperacionalRequest } from '@/types'

export const preoperacionalApi = {
  listar: (vehiculoId: number) =>
    api.get(`/preoperacional-diario/${vehiculoId}`).then((r) => r.data),

  crear: (data: CrearPreoperacionalRequest) =>
    api.post('/preoperacional-diario', data).then((r) => r.data),
}
