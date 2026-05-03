import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

type Step = 'phone' | 'code' | 'password' | 'done'

export function RecoverPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('phone')
  const [telefono, setTelefono] = useState('')
  const [codigo, setCodigo] = useState('')
  const [nuevaContrasena, setNuevaContrasena] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePhone = async () => {
    if (!telefono.trim()) { setError('Ingresa tu número de WhatsApp'); return }
    setLoading(true); setError('')
    try {
      const res = await authApi.solicitarRecuperacion({ telefono })
      if (res.error) { setError(res.error); return }
      setStep('code')
    } catch { setError('Error de conexión') }
    finally { setLoading(false) }
  }

  const handleCode = async () => {
    if (!codigo.trim()) { setError('Ingresa el código'); return }
    setLoading(true); setError('')
    try {
      const res = await authApi.verificarCodigo(telefono, codigo)
      if (res.error) { setError(res.error); return }
      setStep('password')
    } catch { setError('Error de conexión') }
    finally { setLoading(false) }
  }

  const handlePassword = async () => {
    if (nuevaContrasena.length < 4) { setError('Mínimo 4 caracteres'); return }
    setLoading(true); setError('')
    try {
      const res = await authApi.resetearContrasena({ telefono, codigo, nueva_contrasena: nuevaContrasena })
      if (res.error) { setError(res.error); return }
      setStep('done')
      setTimeout(() => navigate('/login'), 2000)
    } catch { setError('Error de conexión') }
    finally { setLoading(false) }
  }

  const stepTitles: Record<Step, string> = {
    phone:    'Recuperar contraseña',
    code:     'Verificar código',
    password: 'Nueva contraseña',
    done:     '¡Listo!',
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-500 to-primary-900 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">Hermes</h1>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">{stepTitles[step]}</h2>

          {step === 'phone' && (
            <div className="flex flex-col gap-4">
              <Input
                label="Número de WhatsApp"
                type="tel"
                placeholder="+57 300 000 0000"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
              />
              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
              <Button onClick={handlePhone} loading={loading} size="lg" className="w-full">
                Enviar código
              </Button>
            </div>
          )}

          {step === 'code' && (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-gray-500">
                Ingresa el código de 6 dígitos enviado a tu WhatsApp.
              </p>
              <Input
                label="Código"
                placeholder="123456"
                maxLength={6}
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
              />
              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
              <Button onClick={handleCode} loading={loading} size="lg" className="w-full">
                Verificar
              </Button>
            </div>
          )}

          {step === 'password' && (
            <div className="flex flex-col gap-4">
              <Input
                label="Nueva contraseña"
                type="password"
                placeholder="••••••••"
                value={nuevaContrasena}
                onChange={(e) => setNuevaContrasena(e.target.value)}
              />
              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
              <Button onClick={handlePassword} loading={loading} size="lg" className="w-full">
                Cambiar contraseña
              </Button>
            </div>
          )}

          {step === 'done' && (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <svg className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-gray-500">Contraseña actualizada. Redirigiendo...</p>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-gray-500">
            <Link to="/login" className="text-primary-500 hover:underline">
              Volver al login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
