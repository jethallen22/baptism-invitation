import { Link } from 'react-router'
import { Ornament } from '../ui/Ornament'

export function Confirmation({ title, message, reference, children, onEdit }) {
  return (
    <section aria-live="polite" className="page-enter card px-6 py-10 text-center sm:px-10">
      <svg viewBox="0 0 48 48" className="mx-auto size-12 text-sage-deep" aria-hidden="true" fill="none">
        <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="1.2" />
        <path d="M15 24.5l6 6 12-13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2 className="mt-5 text-4xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-muted">{message}</p>
      {reference && (
        <div className="mx-auto mt-6 inline-block rounded-xl border border-beige bg-ivory px-5 py-3">
          <p className="eyebrow">Reference</p>
          <p className="mt-1 font-serif text-2xl tracking-[0.15em] text-navy">{reference}</p>
        </div>
      )}
      {children}
      <Ornament className="mx-auto mt-8" />
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {onEdit && (
          <button type="button" className="btn btn-ghost" onClick={onEdit}>
            Update my response
          </button>
        )}
        <Link to="/" viewTransition className="btn btn-primary">
          Back to the invitation
        </Link>
      </div>
      <p className="mt-6 text-xs text-muted">Keep this page's link — you can return to it any time to update your response.</p>
    </section>
  )
}
