import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Layout } from '@/components/layout/Layout'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { Login } from '@/pages/auth/Login'
import { Register } from '@/pages/auth/Register'
import { RecoverPassword } from '@/pages/auth/RecoverPassword'
import { Dashboard } from '@/pages/Dashboard'
import { VehiculoCreate } from '@/pages/vehiculos/VehiculoCreate'
import { VehiculoHistory } from '@/pages/vehiculos/VehiculoHistory'
import { AdminDashboard } from '@/pages/admin/AdminDashboard'
import { AdminVehiculos } from '@/pages/admin/AdminVehiculos'
import { AdminProveedores } from '@/pages/admin/AdminProveedores'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"               element={<Login />} />
          <Route path="/registro"            element={<Register />} />
          <Route path="/recuperar-contrasena" element={<RecoverPassword />} />

          {/* User routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard"                       element={<Dashboard />} />
              <Route path="/vehiculos/nuevo"                 element={<VehiculoCreate />} />
              <Route path="/vehiculos/:vehiculoId/historial" element={<VehiculoHistory />} />
            </Route>
          </Route>

          {/* Admin routes */}
          <Route element={<ProtectedRoute adminOnly />}>
            <Route element={<Layout />}>
              <Route path="/admin"              element={<AdminDashboard />} />
              <Route path="/admin/vehiculos"    element={<AdminVehiculos />} />
              <Route path="/admin/proveedores"  element={<AdminProveedores />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
