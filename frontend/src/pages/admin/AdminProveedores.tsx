import { useEffect, useState } from 'react'
import { proveedoresApi } from '@/api/proveedores'
import { adminApi } from '@/api/admin'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { isApiError, type Proveedor } from '@/types'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

const schema = z.object({
  email:     z.string().email('Email inválido'),
  nombre:    z.string().min(2, 'Nombre requerido'),
  contraseña: z.string().min(4, 'Mínimo 4 caracteres'),
  proveedor: z.string().optional(),
  telefono:  z.string().optional(),
  rol:       z.enum(['usuario', 'admin']),
})
type UserForm = z.infer<typeof schema>

export function AdminProveedores() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [loading, setLoading] = useState(true)
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [editId, setEditId] = useState<number | null>(null)
  const [editNombre, setEditNombre] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [userModalOpen, setUserModalOpen] = useState(false)
  const [userError, setUserError] = useState('')

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UserForm>({
    resolver: zodResolver(schema),
    defaultValues: { rol: 'usuario' },
  })

  const load = () =>
    proveedoresApi.listar()
      .then((r) => setProveedores(r.proveedores ?? r ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  const handleCrear = async () => {
    if (!nuevoNombre.trim()) { setError('Nombre requerido'); return }
    setSaving(true); setError('')
    try {
      const res = await proveedoresApi.crear({ proveedor: nuevoNombre.trim() })
      if (isApiError(res)) { setError(res.error); return }
      setNuevoNombre('')
      load()
    } catch { setError('Error de conexión') }
    finally { setSaving(false) }
  }

  const handleEditar = async () => {
    if (!editId || !editNombre.trim()) return
    setSaving(true)
    try {
      await proveedoresApi.actualizar(editId, { proveedor: editNombre.trim() })
      setEditId(null); setEditNombre('')
      load()
    } finally { setSaving(false) }
  }

  const handleEliminar = async (id: number) => {
    if (!confirm('¿Eliminar este proveedor?')) return
    await proveedoresApi.eliminar(id)
    load()
  }

  const handleCrearUsuario = async (data: UserForm) => {
    setUserError('')
    try {
      const res = await adminApi.crearUsuario(data)
      if (isApiError(res)) { setUserError(res.error); return }
      setUserModalOpen(false)
      reset()
    } catch { setUserError('Error de conexión') }
  }

  if (loading) return <PageLoader />

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Proveedores</h1>
        <Button onClick={() => setUserModalOpen(true)} variant="secondary">
          + Crear usuario
        </Button>
      </div>

      {/* Nuevo proveedor */}
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
        <h3 className="mb-3 font-semibold text-gray-700">Nuevo proveedor</h3>
        <div className="flex gap-3">
          <Input
            placeholder="Nombre del proveedor"
            value={nuevoNombre}
            onChange={(e) => setNuevoNombre(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCrear() }}
            className="flex-1"
          />
          <Button onClick={handleCrear} loading={saving}>Agregar</Button>
        </div>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      </div>

      {/* List */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Proveedor</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {proveedores.length === 0 && (
              <tr><td colSpan={3} className="py-8 text-center text-gray-400">Sin proveedores.</td></tr>
            )}
            {proveedores.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 text-gray-400">{p.id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{p.proveedor}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => { setEditId(p.id); setEditNombre(p.proveedor) }}>
                      Editar
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleEliminar(p.id)}>
                      Eliminar
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      <Modal open={editId !== null} onClose={() => setEditId(null)} title="Editar proveedor">
        <div className="flex flex-col gap-4">
          <Input
            label="Nombre"
            value={editNombre}
            onChange={(e) => setEditNombre(e.target.value)}
          />
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setEditId(null)}>Cancelar</Button>
            <Button onClick={handleEditar} loading={saving}>Guardar</Button>
          </div>
        </div>
      </Modal>

      {/* Create user modal */}
      <Modal open={userModalOpen} onClose={() => setUserModalOpen(false)} title="Crear usuario" maxWidth="max-w-md">
        <form onSubmit={handleSubmit(handleCrearUsuario)} className="flex flex-col gap-4">
          <Input label="Email *" type="email" error={errors.email?.message} {...register('email')} />
          <Input label="Nombre *" error={errors.nombre?.message} {...register('nombre')} />
          <Input label="Contraseña *" type="password" error={errors.contraseña?.message} {...register('contraseña')} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Proveedor</label>
            <select className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50" {...register('proveedor')}>
              <option value="">Sin proveedor</option>
              {proveedores.map((p) => <option key={p.id} value={p.proveedor}>{p.proveedor}</option>)}
            </select>
          </div>
          <Input label="Teléfono" {...register('telefono')} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Rol</label>
            <select className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50" {...register('rol')}>
              <option value="usuario">Usuario</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {userError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{userError}</p>}
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => setUserModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>Crear usuario</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
