import { NavLink, Outlet, useOutletContext } from 'react-router'
import { signOut } from '../../services/admin'

const NAV = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/guests', label: 'Guests' },
  { to: '/admin/godparents', label: 'Godparents' },
  { to: '/admin/photos', label: 'Photobooth' },
  { to: '/admin/gallery', label: 'Gallery' },
  { to: '/admin/gifts', label: 'Gifts' },
  { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/settings', label: 'Event settings' },
]

export function AdminLayout() {
  const { session } = useOutletContext()
  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-navy text-ivory' : 'text-charcoal hover:bg-champagne/60'
    }`

  return (
    <div className="min-h-svh bg-ivory lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-beige/60 bg-paper/70 lg:sticky lg:top-0 lg:h-svh lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:px-5 lg:py-7">
          <p className="font-serif text-2xl text-navy">Celebration Admin</p>
          <p className="hidden truncate text-xs text-muted lg:mt-1 lg:block">{session.user.email}</p>
          <button type="button" className="btn btn-ghost btn-sm lg:hidden" onClick={() => signOut()}>
            Sign out
          </button>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-4 pb-3 lg:flex-col lg:px-3">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden px-5 pt-6 lg:block">
          <a href="/" target="_blank" rel="noreferrer" className="block py-2 text-sm text-muted underline">
            View site
          </a>
          <button type="button" className="btn btn-ghost btn-sm mt-3 w-full" onClick={() => signOut()}>
            Sign out
          </button>
        </div>
      </aside>
      <main id="main" className="min-w-0 px-4 py-6 sm:px-8 lg:py-10">
        <Outlet />
      </main>
    </div>
  )
}

export function AdminHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-4xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
