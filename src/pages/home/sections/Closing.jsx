import { useRef } from 'react'
import { Link } from 'react-router'
import { formatEventDate } from '../../../helpers/format'
import { gsap, MOTION_OK, SplitText, useGSAP } from '../../../lib/gsap'
import { fadeUp } from '../motion'

const MESSAGE = 'Your presence is the greatest blessing we could ask for. We look forward to celebrating this beautiful day with you.'

export function Closing({ event }) {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        const quote = q('[data-quote]')[0]
        // Words light up one by one as the reader moves through the sentence.
        SplitText.create(quote, {
          type: 'words',
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.14 },
              { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: quote, start: 'top 78%', end: 'bottom 45%', scrub: true } },
            ),
        })
        fadeUp(q('[data-closing-fade]'), q('[data-closing-fade]')[0], { start: 'top 90%', amount: 0.2 })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="closing-title" className="relative z-10 overflow-hidden bg-ivory px-5 pb-32 pt-24 sm:px-8 lg:pb-44">
      <h2 id="closing-title" className="sr-only">With gratitude</h2>
      <svg aria-hidden="true" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full opacity-70">
        <g className="ripple-breathe" fill="none" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <ellipse cx="500" cy="230" rx="160" ry="26" stroke="#B89E74" opacity=".6" />
          <ellipse cx="500" cy="230" rx="300" ry="50" stroke="#A9BBCB" opacity=".45" />
          <ellipse cx="500" cy="230" rx="460" ry="76" stroke="#B89E74" opacity=".25" />
        </g>
      </svg>
      <div className="relative mx-auto max-w-4xl text-center">
        <p data-quote className="font-serif text-[clamp(2.1rem,5.2vw,4.4rem)] font-light leading-[1.15] text-navy">
          {MESSAGE}
        </p>
        <p data-closing-fade className="mt-10 font-script text-4xl text-gold">With love, the family of {event.baby_name}</p>
        <p data-closing-fade className="mt-4 text-[0.78rem] font-semibold uppercase tracking-[0.26em] text-muted">
          {formatEventDate(event.baptism_date)} · {event.church_name}
        </p>
        <div data-closing-fade className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/invite" viewTransition className="btn btn-primary">RSVP now</Link>
          <Link to="/photobooth" viewTransition className="btn btn-ghost">Visit the photobooth</Link>
        </div>
      </div>
    </section>
  )
}
