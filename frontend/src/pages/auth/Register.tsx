import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { authApi } from '@/api/auth'
import { proveedoresApi } from '@/api/proveedores'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { isApiError, type Proveedor } from '@/types'

const schema = z.object({
  email: z.string().email('Email inválido'),
  nombre: z.string().min(2, 'Nombre requerido'),
  contraseña: z.string().min(4, 'Mínimo 4 caracteres'),
  proveedor: z.string().min(1, 'Selecciona un proveedor'),
  telefono: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function Register() {
  const navigate = useNavigate()
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    proveedoresApi.listar()
      .then((r) => setProveedores(r.proveedores ?? r ?? []))
      .catch(() => {})
  }, [])

  const onSubmit = async (data: FormData) => {
    setServerError('')
    try {
      const res = await authApi.registro(data)
      if (isApiError(res)) {
        setServerError(res.error)
        return
      }
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch {
      setServerError('Error de conexión. Intenta de nuevo.')
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-500 to-primary-900 p-4">
        <div className="rounded-2xl bg-white p-8 text-center shadow-2xl">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <svg className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900">¡Registro exitoso!</h2>
          <p className="mt-2 text-gray-500">Redirigiendo al login...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-500 to-primary-900 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">Hermes</h1>
          <p className="mt-1 text-white/70">Crea tu cuenta</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">Registro</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input
              label="Nombre completo"
              placeholder="Juan Pérez"
              error={errors.nombre?.message}
              {...register('nombre')}
            />
            <Input
              label="Correo electrónico"
              type="email"
              placeholder="tu@email.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              error={errors.contraseña?.message}
              {...register('contraseña')}
            />

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Proveedor</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                {...register('proveedor')}
              >
                <option value="">Seleccionar proveedor...</option>
                {proveedores.map((p) => (
                  <option key={p.id} value={p.proveedor}>{p.proveedor}</option>
                ))}
              </select>
              {errors.proveedor && <p className="text-xs text-red-500">{errors.proveedor.message}</p>}
            </div>

            <Input
              label="Teléfono WhatsApp (opcional)"
              type="tel"
              placeholder="+57 300 000 0000"
              hint="Para recuperación de contraseña"
              error={errors.telefono?.message}
              {...register('telefono')}
            />

            {serverError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{serverError}</p>
            )}

            <Button type="submit" loading={isSubmitting} className="mt-2 w-full" size="lg">
              Crear cuenta
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-primary-500 hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
