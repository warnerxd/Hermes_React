import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/authStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { isApiError } from '@/types'

const schema = z.object({
  email: z.string().email('Email inválido'),
  contraseña: z.string().min(4, 'Mínimo 4 caracteres'),
})

type FormData = z.infer<typeof schema>

export function Login() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setServerError('')
    try {
      const res = await authApi.login(data)
      if (isApiError(res)) {
        setServerError(res.error)
        return
      }
      setUser(res)
      navigate(res.rol === 'admin' ? '/admin' : '/dashboard')
    } catch {
      setServerError('Error de conexión. Intenta de nuevo.')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-500 to-primary-900 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">Hermes</h1>
          <p className="mt-1 text-white/70">Gestión de Flota Vehicular</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">Iniciar sesión</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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

            {serverError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{serverError}</p>
            )}

            <Button type="submit" loading={isSubmitting} className="mt-2 w-full" size="lg">
              Ingresar
            </Button>
          </form>

          <div className="mt-6 flex flex-col gap-2 text-center text-sm text-gray-500">
            <Link to="/recuperar-contrasena" className="text-primary-500 hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
            <span>
              ¿No tienes cuenta?{' '}
              <Link to="/registro" className="text-primary-500 hover:underline">
                Regístrate
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
