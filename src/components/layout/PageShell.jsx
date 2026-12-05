import { useEventSettings } from '../../hooks/useEventSettings'
import { Footer } from './Footer'
import { SiteHeader } from './SiteHeader'

// Internal pages: sticky header, quiet single entrance, footer.
export function PageShell({ children, className = '' }) {
  const { event } = useEventSettings()
  return (
    <>
      <SiteHeader babyName={event?.baby_name} />
      <main id="main" className={`page-enter min-h-[70svh] ${className}`}>
        {children}
      </main>
      <Footer event={event} />
    </>
  )
}

export function PageIntro({ eyebrow, title, children }) {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-10 pt-14 text-center sm:px-8 sm:pt-20">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="mt-4 text-5xl sm:text-6xl">{title}</h1>
      {children && <div className="mx-auto mt-5 max-w-xl text-lg text-muted">{children}</div>}
    </div>
  )
}
