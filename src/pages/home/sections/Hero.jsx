import { useRef } from 'react'
import { formatEventDate } from '../../../helpers/format'
import { EASE, gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from '../../../lib/gsap'

const MOTES = [
  { left: '18%', top: '58%', d: '11s', delay: '0s', dx: '18px', size: 3 },
  { left: '28%', top: '72%', d: '9s', delay: '2.5s', dx: '-14px', size: 2 },
  { left: '41%', top: '64%', d: '13s', delay: '1s', dx: '10px', size: 2 },
  { left: '57%', top: '70%', d: '10s', delay: '4s', dx: '-20px', size: 3 },
  { left: '66%', top: '56%', d: '12s', delay: '0.5s', dx: '16px', size: 2 },
  { left: '78%', top: '68%', d: '9.5s', delay: '3s', dx: '-12px', size: 3 },
  { left: '86%', top: '60%', d: '14s', delay: '5s', dx: '8px', size: 2 },
  { left: '10%', top: '66%', d: '12.5s', delay: '6s', dx: '12px', size: 2 },
]

const RIPPLES = [
  { rx: 70, ry: 12, o: 0.9 },
  { rx: 150, ry: 26, o: 0.65 },
  { rx: 250, ry: 42, o: 0.45 },
  { rx: 370, ry: 62, o: 0.28 },
  { rx: 490, ry: 82, o: 0.16 },
]

export function Hero({ event, onExplore }) {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        const name = SplitText.create(q('[data-hero-name]'), { type: 'chars', mask: 'chars' })
        const headline = SplitText.create(q('[data-hero-headline]'), { type: 'lines', mask: 'lines' })

        // Entrance: the droplet falls, the water answers, then the name rises out of it.
        gsap
          .timeline({
            defaults: { ease: EASE.out },
            onComplete: () => {
              name.revert()
              headline.revert()
            },
          })
          .fromTo(q('[data-droplet]'), { y: '-48vh', opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power2.in' })
          .to(q('[data-droplet]'), { opacity: 0, scale: 0.4, duration: 0.3, ease: 'power1.out' })
          .from(q('[data-ripple]'), { scale: 0.15, opacity: 0, duration: 2, stagger: 0.13, svgOrigin: '500 150' }, 0.62)
          .from(q('[data-hero-eyebrow]'), { y: 12, opacity: 0, duration: 0.9 }, 0.75)
          .from(name.chars, { yPercent: 115, duration: 1.25, stagger: { amount: 0.45, ease: 'power2.out' } }, 0.85)
          .from(headline.lines, { yPercent: 105, duration: 1, stagger: 0.1 }, 1.25)
          .from(q('[data-hero-rule]'), { scaleX: 0, duration: 1.1, ease: EASE.inOut }, 1.4)
          .from(q('[data-hero-fade]'), { y: 10, opacity: 0, duration: 0.8, stagger: { amount: 0.24, ease: 'power2.out' } }, 1.55)
          .from(q('[data-hero-late]'), { opacity: 0, duration: 0.8 }, 2.05)

        // Scroll: hold the hero while the next chapter rises over it like a water line.
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
          .to(q('[data-hero-content]'), { yPercent: -16, opacity: 0, ease: 'none' }, 0)
          .to(q('[data-hero-water]'), { scale: 1.45, opacity: 0.2, transformOrigin: '50% 60%', ease: 'none' }, 0)
          .to(q('[data-hero-light]'), { yPercent: 10, ease: 'none' }, 0)
        ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom top', pin: true, pinSpacing: false })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="hero-name" className="relative isolate h-svh min-h-[620px] overflow-hidden bg-ivory">
      {/* Light */}
      <div data-hero-light aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="ambient-a absolute -left-[25%] -top-[35%] size-[95vmax] rounded-full bg-[radial-gradient(closest-side,rgba(233,221,200,.95),rgba(233,221,200,0))]" />
        <div className="ambient-b absolute -right-[30%] top-[25%] size-[85vmax] rounded-full bg-[radial-gradient(closest-side,rgba(169,187,203,.5),rgba(169,187,203,0))]" />
        <div className="light-rays absolute left-[calc(50%-60vmax)] top-0 h-[80%] w-[120vmax] bg-[conic-gradient(from_168deg_at_50%_0%,transparent_0deg,rgba(255,253,248,.95)_5deg,transparent_11deg,transparent_17deg,rgba(255,253,248,.7)_21deg,transparent_27deg)] opacity-80 [mask-image:linear-gradient(to_bottom,black_20%,transparent)]" />
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-b from-transparent to-dusty/35" />
      </div>

      {/* Water */}
      <svg
        data-hero-water
        aria-hidden="true"
        viewBox="0 0 1000 300"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-x-0 bottom-[6%] h-[34%] w-full"
      >
        <g className="ripple-breathe" fill="none">
          {RIPPLES.map((r, i) => (
            <ellipse key={i} data-ripple cx="500" cy="150" rx={r.rx} ry={r.ry} stroke={i % 2 ? '#A9BBCB' : '#B89E74'} strokeWidth="1.1" opacity={r.o} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>
      <div
        data-droplet
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[calc(94%-17%)] h-5 w-3.5 -translate-x-1/2 -translate-y-full rounded-[50%_50%_50%_50%/62%_62%_38%_38%] bg-gradient-to-b from-white to-dusty opacity-0 shadow-[0_0_18px_rgba(255,253,248,.9)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="mote absolute rounded-full bg-white shadow-[0_0_8px_rgba(255,253,248,.9)]"
            style={{ left: m.left, top: m.top, width: m.size, height: m.size, '--d': m.d, '--delay': m.delay, '--dx': m.dx }}
          />
        ))}
      </div>

      {/* Words */}
      <div data-hero-content className="relative z-10 flex h-full flex-col items-center justify-center px-5 pb-16 pt-20 text-center">
        <p data-hero-eyebrow className="eyebrow">The Holy Baptism of</p>
        <h1
          id="hero-name"
          data-hero-name
          className="mt-3 font-serif text-[clamp(5.5rem,24vw,15rem)] font-light leading-[1.02] tracking-[-0.02em] text-navy"
        >
          {event.baby_name}
        </h1>
        {/* <p data-hero-headline className="mt-1 max-w-xl font-serif text-[clamp(1.45rem,3.6vw,2.2rem)] italic leading-tight text-navy">
          A Beautiful Beginning, A Lifetime of Grace
        </p> */}
        <span data-hero-rule aria-hidden="true" className="mt-6 block h-px w-24 bg-gold" />
        <p data-hero-fade className="mt-5 text-[0.78rem] font-semibold uppercase tracking-[0.26em] text-charcoal">
          {formatEventDate(event.baptism_date)}
        </p>
        <p data-hero-fade className="mt-1 font-serif text-xl text-muted">{event.church_name}</p>
        <p data-hero-fade className="mt-5 hidden max-w-md text-[0.95rem] text-muted min-[400px]:block">
          {event.event_description}
        </p>
        <button data-hero-fade type="button" className="btn btn-primary mt-8" onClick={() => onExplore('#blessing')}>
          Explore the Invitation
        </button>
      </div>

      <div data-hero-late aria-hidden="true" className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 [@media(max-height:760px)]:hidden">
        <span className="text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-muted">Scroll</span>
        <span className="scroll-cue relative block h-10 w-px overflow-hidden bg-navy/15" />
      </div>
    </section>
  )
}
