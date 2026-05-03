import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export function Navbar() {
  const { user, logout, isAdmin } = useAuthStore()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLinks = isAdmin()
    ? [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/vehiculos', label: 'Vehículos' },
        { to: '/admin/proveedores', label: 'Proveedores' },
      ]
    : [
        { to: '/dashboard', label: 'Mis Vehículos' },
        { to: '/vehiculos/nuevo', label: 'Registrar Vehículo' },
      ]

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-gradient-to-r from-primary-500 to-primary-900 shadow-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link to={isAdmin() ? '/admin' : '/dashboard'} className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-white">Hermes</span>
          <span className="hidden rounded bg-white/20 px-1.5 py-0.5 text-xs text-white sm:block">
            Fleet
          </span>
        </Link>

        {/* Nav links */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={[
                'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                pathname === link.to
                  ? 'bg-white/20 text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white',
              ].join(' ')}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* User menu */}
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-white/80 sm:block">
            {user?.nombre ?? user?.email}
          </span>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-white/30 px-3 py-1.5 text-sm text-white transition-colors hover:bg-white/10"
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  )
}
