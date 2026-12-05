import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { PUBLIC_NAV } from '../../constants/routes'

function Monogram({ initial }) {
  return (
    <span className="grid size-10 place-items-center rounded-full border border-current/30 font-serif text-xl leading-none">
      {initial}
    </span>
  )
}

export function SiteHeader({ babyName = '', overlay = false }) {
  const location = useLocation()
  // The menu belongs to the page it was opened on, so navigating closes it without an effect.
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === location.pathname
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    if (!overlay) return
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [overlay])

  const linkClass = ({ isActive }) =>
    `link-underline py-2 text-[0.78rem] font-semibold uppercase tracking-[0.2em] ${isActive ? 'bg-[length:100%_1px]' : ''}`

  // The mobile menu sits outside <header>: backdrop-filter there would trap a fixed child.
  return (
    <>
    <header
      className={`${
        overlay ? 'fixed transition-[background-color,border-color] duration-300' : 'sticky'
      } ${!overlay || scrolled || open ? 'border-b border-beige/50 bg-ivory/90 backdrop-blur-md' : 'border-b border-transparent'} inset-x-0 top-0 z-40 text-navy`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" viewTransition className="flex items-center gap-3" aria-label={`${babyName || 'Home'} — home`}>
          <Monogram initial={babyName?.[0] ?? '✝'} />
          <span className="hidden font-serif text-xl italic sm:inline">{babyName}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {PUBLIC_NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end viewTransition className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="grid size-11 place-items-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpenOn(open ? null : location.pathname)}
        >
          <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true">
            <path
              d={open ? 'M3 1l16 12M19 1L3 13' : 'M1 2h20M6 12h15'}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{ transition: 'd 220ms var(--ease-out-strong)' }}
            />
          </svg>
        </button>
      </div>
    </header>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="page-enter fixed inset-x-0 bottom-0 top-18 z-40 flex flex-col gap-2 overflow-y-auto bg-ivory px-6 pt-8 md:hidden"
        >
          {PUBLIC_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              viewTransition
              className={({ isActive }) =>
                `border-b border-beige/60 py-4 font-serif text-4xl ${isActive ? 'italic text-navy' : 'text-charcoal'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link to="/godparent" viewTransition className="mt-6 text-sm uppercase tracking-[0.2em] text-muted">
            Godparent invitation →
          </Link>
        </nav>
      )}
    </>
  )
}
