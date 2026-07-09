import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { CalendarCheck, LogOut, LayoutDashboard } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { cn, getInitials } from '@/lib/utils'

export function PublicLayout() {
  const { user, isAuthenticated, isStaff, logout } = useAuth()
  const navigate = useNavigate()

  const navLink = (isActive: boolean) =>
    cn(
      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100',
    )

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold text-slate-900">Citas Online</span>
          </Link>

          <nav className="flex items-center gap-1">
            {isAuthenticated && !isStaff && (
              <NavLink to="/mis-citas" className={({ isActive }) => navLink(isActive)}>
                Mis citas
              </NavLink>
            )}
            {isStaff && (
              <NavLink to="/admin" className={({ isActive }) => navLink(isActive)}>
                <span className="flex items-center gap-1.5">
                  <LayoutDashboard className="h-4 w-4" /> Panel
                </span>
              </NavLink>
            )}

            <div className="ml-2 flex items-center gap-2 border-l border-slate-200 pl-3">
              {isAuthenticated ? (
                <>
                  <span className="hidden items-center gap-2 sm:flex">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                      {getInitials(`${user?.firstName} ${user?.lastName}`)}
                    </span>
                    <span className="text-sm font-medium text-slate-700">{user?.firstName}</span>
                  </span>
                  <button
                    onClick={() => {
                      logout()
                      navigate('/')
                    }}
                    className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-rose-600"
                    title="Cerrar sesión"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <Link to="/login" className={navLink(false)}>
                  Iniciar sesión
                </Link>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-400">
        Citas Online · Reserva tu cita en minutos
      </footer>
    </div>
  )
}
