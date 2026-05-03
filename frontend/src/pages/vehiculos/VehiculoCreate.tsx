import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { vehiculosApi } from '@/api/vehiculos'
import { useAuthStore } from '@/store/authStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { isApiError } from '@/types'

const TONELAJES = ['3.5T', '5T', '8T', '10T', '15T', '20T', '25T', '30T', '34T', '40T', 'Otro']
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

const schema = z.object({
  placa:           z.string().min(5, 'Placa requerida').max(10),
  tonelaje:        z.string().min(1, 'Selecciona tonelaje'),
  marca:           z.string().optional(),
  modelo:          z.coerce.number().int().min(1990).max(2100).optional().or(z.literal('')),
  ciudad:          z.string().optional(),
  cedula:          z.string().optional(),
  mes_inscripcion: z.coerce.number().int().min(1).max(12).optional().or(z.literal('')),
  año_inscripcion: z.coerce.number().int().min(1990).max(2100).optional().or(z.literal('')),
  soat:            z.string().optional(),
  tecnomecanica:   z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function VehiculoCreate() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    if (!user) return
    setServerError('')
    try {
      const payload = {
        placa:           data.placa.toUpperCase(),
        tonelaje:        data.tonelaje,
        marca:           data.marca || undefined,
        modelo:          data.modelo ? Number(data.modelo) : undefined,
        ciudad:          data.ciudad || undefined,
        cedula:          data.cedula || undefined,
        mes_inscripcion: data.mes_inscripcion ? Number(data.mes_inscripcion) : undefined,
        año_inscripcion: data.año_inscripcion ? Number(data.año_inscripcion) : undefined,
        soat:            data.soat || undefined,
        tecnomecanica:   data.tecnomecanica || undefined,
      }
      const res = await vehiculosApi.crear(user.id, payload)
      if (isApiError(res)) { setServerError(res.error); return }
      navigate('/dashboard')
    } catch {
      setServerError('Error de conexión. Intenta de nuevo.')
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Registrar vehículo</h1>
        <p className="text-gray-500">El vehículo quedará pendiente de aprobación.</p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {/* Datos básicos */}
          <h3 className="font-semibold text-gray-700">Datos básicos</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Placa *"
              placeholder="ABC123"
              error={errors.placa?.message}
              {...register('placa')}
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Tonelaje *</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                {...register('tonelaje')}
              >
                <option value="">Seleccionar...</option>
                {TONELAJES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.tonelaje && <p className="text-xs text-red-500">{errors.tonelaje.message}</p>}
            </div>
            <Input label="Marca" placeholder="Kenworth, Freightliner..." {...register('marca')} />
            <Input label="Año modelo" type="number" placeholder="2020" {...register('modelo')} />
            <Input label="Ciudad" placeholder="Bogotá" {...register('ciudad')} />
            <Input label="Cédula propietario" placeholder="1234567890" {...register('cedula')} />
          </div>

          <hr className="border-gray-100" />

          {/* Inscripción */}
          <h3 className="font-semibold text-gray-700">Inscripción</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Mes de inscripción</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                {...register('mes_inscripcion')}
              >
                <option value="">Seleccionar...</option>
                {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <Input label="Año de inscripción" type="number" placeholder="2024" {...register('año_inscripcion')} />
          </div>

          <hr className="border-gray-100" />

          {/* Documentación */}
          <h3 className="font-semibold text-gray-700">Documentación</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Vencimiento SOAT" type="date" {...register('soat')} />
            <Input label="Vencimiento Tecnomecánica" type="date" {...register('tecnomecanica')} />
          </div>

          {serverError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{serverError}</p>
          )}

          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>
              Cancelar
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Registrar vehículo
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
