// ──────────────────────────────────────────────
// Auth
// ──────────────────────────────────────────────

export interface LoginRequest {
  email: string
  contraseña: string
}

export interface LoginResponse {
  id: number
  email: string
  nombre: string
  proveedor: string | null
  rol: 'usuario' | 'admin'
  token: string
  error?: string
}

export interface RegistroRequest {
  email: string
  nombre: string
  contraseña: string
  proveedor: string
  telefono?: string
}

export interface RecuperacionRequest {
  telefono: string
}

export interface ResetearContrasenaRequest {
  telefono: string
  codigo: string
  nueva_contrasena: string
}

// ──────────────────────────────────────────────
// Proveedor
// ──────────────────────────────────────────────

export interface Proveedor {
  id: number
  proveedor: string
}

export interface CrearProveedorRequest {
  proveedor: string
}

// ──────────────────────────────────────────────
// Vehiculo
// ──────────────────────────────────────────────

/** activo: -1 rechazado | 0 pendiente | 1 activo */
export type VehiculoEstado = -1 | 0 | 1

export interface Vehiculo {
  id: number
  usuario_id: number
  placa: string
  tonelaje: string
  proveedor: string | null
  marca: string | null
  modelo: number | null
  ciudad: string | null
  cedula: string | null
  mes_inscripcion: number | null
  año_inscripcion: number | null
  soat: string | null
  tecnomecanica: string | null
  pdf_ruta: string | null
  pdf_certificado_aliado: string | null
  pdf_certificado_latin: string | null
  pdf_nit: string | null
  pdf_soat: string | null
  pdf_tecnomecanica: string | null
  activo: VehiculoEstado
  motivo_rechazo: string | null
  motivo_pendiente: string | null
  fecha_desactivacion: string | null
}

export interface CrearVehiculoRequest {
  placa: string
  tonelaje: string
  marca?: string
  modelo?: number
  ciudad?: string
  cedula?: string
  proveedor?: string
  mes_inscripcion?: number
  año_inscripcion?: number
  soat?: string
  tecnomecanica?: string
}

export interface ActualizarVehiculoRequest extends Partial<CrearVehiculoRequest> {}

// ──────────────────────────────────────────────
// Historial de vehículo
// ──────────────────────────────────────────────

export interface HistorialVehiculo {
  id: number
  vehiculo_id: number
  mes: number
  año: number
  descripcion: string | null
  fecha_carga: string
  pdf_preoperacional: string | null
  pdf_mantenimiento: string | null
  pdf_mantenimiento_correctivo: string | null
  pdfs_correctivo_adicionales: string | null
}

export interface CrearHistorialRequest {
  mes: number
  año: number
  descripcion?: string
}

// ──────────────────────────────────────────────
// Preoperacional diario
// ──────────────────────────────────────────────

export interface PreoperacionalDiario {
  id: number
  vehiculo_id: number
  usuario_id: number | null
  fecha: string
  frenos: number
  llantas: number
  direccion: number
  sin_fugas: number
  luces_delanteras: number
  luces_traseras: number
  direccionales: number
  nivel_aceite: number
  temperatura_motor: number
  extintor: number
  soat_doc_vigente: number
  revision_tecnica: number
  licencia_conduccion: number
  sin_alcohol_drogas: number
  conductor_descansado: number
  observaciones: string | null
  fecha_registro: string
}

export interface CrearPreoperacionalRequest {
  vehiculo_id: number
  fecha: string
  frenos: number
  llantas: number
  direccion: number
  sin_fugas: number
  luces_delanteras: number
  luces_traseras: number
  direccionales: number
  nivel_aceite: number
  temperatura_motor: number
  extintor: number
  soat_doc_vigente: number
  revision_tecnica: number
  licencia_conduccion: number
  sin_alcohol_drogas: number
  conductor_descansado: number
  observaciones?: string
}

// ──────────────────────────────────────────────
// Admin
// ──────────────────────────────────────────────

export interface EstadisticasAdmin {
  total_vehiculos: number
  vehiculos_activos: number
  vehiculos_pendientes: number
  vehiculos_rechazados: number
  alertas_soat: number
  alertas_preoperacional: number
}

export interface AlertaSoat {
  vehiculo_id: number
  placa: string
  proveedor: string | null
  soat: string | null
  tecnomecanica: string | null
}

export interface AlertaPreoperacional {
  vehiculo_id: number
  placa: string
  proveedor: string | null
  ultimo_preoperacional: string | null
}

export interface AuditoriaItem {
  id: number
  vehiculo_id: number
  placa: string
  admin_id: number | null
  admin_nombre: string | null
  accion: string
  detalle: string | null
  fecha: string
}

export interface CrearUsuarioAdminRequest {
  email: string
  nombre: string
  contraseña: string
  proveedor?: string
  telefono?: string
  rol: 'usuario' | 'admin'
}

// ──────────────────────────────────────────────
// API generic wrapper
// ──────────────────────────────────────────────

export interface ApiError {
  error: string
}

export type ApiResponse<T> = T | ApiError

export function isApiError(r: unknown): r is ApiError {
  return typeof r === 'object' && r !== null && 'error' in r
}
