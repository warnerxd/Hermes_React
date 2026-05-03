import { api } from './client'
import type {
  LoginRequest, LoginResponse,
  RegistroRequest,
  RecuperacionRequest,
  ResetearContrasenaRequest,
} from '@/types'

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<LoginResponse>('/auth/login', data).then((r) => r.data),

  registro: (data: RegistroRequest) =>
    api.post('/auth/registro', data).then((r) => r.data),

  solicitarRecuperacion: (data: RecuperacionRequest) =>
    api.post('/auth/solicitar-recuperacion', data).then((r) => r.data),

  verificarCodigo: (telefono: string, codigo: string) =>
    api.post('/auth/verificar-codigo', { telefono, codigo }).then((r) => r.data),

  resetearContrasena: (data: ResetearContrasenaRequest) =>
    api.post('/auth/resetear-contrasena', data).then((r) => r.data),
}
