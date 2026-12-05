import { useRef } from 'react'
import { Link } from 'react-router'
import { gsap, MOTION_OK, useGSAP } from '../../../lib/gsap'
import { fadeUp, revealLines } from '../motion'

export function InvitationPaths() {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        fadeUp(q('[data-eyebrow]'), root.current, { start: 'top 75%' })
        revealLines(q('[data-title]')[0], { start: 'top 80%' })
        fadeUp(q('[data-path]'), q('[data-paths]')[0], { start: 'top 82%', y: 40, amount: 0.12 })
      })
    },
    { scope: root },
  )

  const card =
    'group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[24px] p-8 transition-transform duration-300 ease-[var(--ease-out-strong)] sm:p-10 [@media(hover:hover)]:hover:-translate-y-1'

  return (
    <section ref={root} id="rsvp" aria-labelledby="rsvp-title" className="relative z-10 bg-ivory px-5 py-28 sm:px-8 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p data-eyebrow className="eyebrow">Invitation & RSVP</p>
          <h2 id="rsvp-title" data-title className="mx-auto mt-5 max-w-2xl text-[clamp(2.8rem,6vw,5rem)] font-light">
            Two invitations, one celebration
          </h2>
        </div>

        <div data-paths className="mt-16 grid gap-6 md:grid-cols-2">
          <article data-path className={`${card} border border-beige bg-ivory`}>
            <div aria-hidden="true" className="absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(169,187,203,.45),transparent)] transition-transform duration-700 [@media(hover:hover)]:group-hover:scale-110" />
            <div className="relative">
              <p className="eyebrow">For our guests</p>
              <h3 className="mt-4 text-5xl">Join us in celebration</h3>
              <p className="mt-4 max-w-sm text-muted">
                Open the personal link we sent you — or enter your invitation code — to see the details and RSVP.
              </p>
            </div>
            <Link to="/invite" viewTransition className="btn btn-primary relative mt-10 self-start">
              RSVP as a guest
            </Link>
          </article>

          <article data-path className={`${card} bg-navy text-ivory`}>
            <div aria-hidden="true" className="absolute -bottom-28 -left-20 size-80 rounded-full bg-[radial-gradient(closest-side,rgba(233,221,200,.22),transparent)] transition-transform duration-700 [@media(hover:hover)]:group-hover:scale-110" />
            <div className="relative">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-dusty">For our godparents</p>
              <h3 className="mt-4 text-5xl text-ivory">A letter, just for you</h3>
              <p className="mt-4 max-w-sm text-ivory/75">
                A more personal invitation to be part of his journey of faith. Open it with your godparent link or code.
              </p>
            </div>
            <Link to="/godparent" viewTransition className="btn btn-light relative mt-10 self-start">
              Open godparent invitation
            </Link>
          </article>
        </div>
      </div>
    </section>
  )
}
