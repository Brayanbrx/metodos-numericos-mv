import { Suspense, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LoaderCircle, Menu, Sigma, X } from 'lucide-react'
import { NAV_ITEMS } from '../../navigation'
import { CreditsBar } from './CreditsBar'

function Brand() {
  return (
    <NavLink to="/" className="flex items-center gap-2 text-white">
      <span className="grid size-8 place-items-center rounded-md bg-white/10">
        <Sigma className="size-5" aria-hidden="true" />
      </span>
      <span className="text-lg font-semibold tracking-tight">HilbertLab</span>
    </NavLink>
  )
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
        <li key={path}>
          <NavLink
            to={path}
            end={path === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? 'bg-white text-blue-950' : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  // El menú móvil queda abierto solo en la ruta donde se abrió: se cierra al navegar.
  const [menuOpenAt, setMenuOpenAt] = useState<string | null>(null)
  const menuOpen = menuOpenAt === pathname
  const closeMenu = () => setMenuOpenAt(null)

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-800 lg:flex">
      {/* Barra lateral (escritorio) */}
      <aside className="hidden w-64 shrink-0 flex-col gap-8 bg-blue-950 px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <Brand />
        <nav aria-label="Navegación principal">
          <NavLinks />
        </nav>
        <p className="mt-auto text-xs text-blue-300">Métodos Numéricos · Unidad 3</p>
      </aside>

      {/* Barra superior (móvil) */}
      <header className="sticky top-0 z-20 bg-blue-950 lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Brand />
          <button
            type="button"
            onClick={() => setMenuOpenAt(menuOpen ? null : pathname)}
            className="rounded-md p-2 text-blue-100 hover:bg-white/10"
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {menuOpen && (
          <nav id="menu-movil" aria-label="Navegación principal" className="border-t border-white/10 px-4 py-3">
            <NavLinks onNavigate={closeMenu} />
          </nav>
        )}
      </header>

      <div className="min-w-0 flex-1">
        <CreditsBar />
        <main className="px-4 py-6 sm:px-8 lg:py-10">
          <div className="mx-auto max-w-6xl">
            <Suspense
              fallback={
                <p role="status" className="flex items-center gap-2 text-slate-500">
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Cargando…
                </p>
              }
            >
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}
