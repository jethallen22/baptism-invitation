import { useRef } from 'react'
import { dateParts, formatTime, mapsUrl } from '../../../helpers/format'
import { EASE, gsap, MOTION_OK, useGSAP } from '../../../lib/gsap'
import { fadeUp, revealLines } from '../motion'

function Venue({ label, name, address, time, mapUrl }) {
  const href = mapsUrl(address, mapUrl)
  return (
    <article data-venue className="rounded-[20px] border border-ivory/15 bg-ivory/[0.04] p-7 sm:p-9">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-dusty">{label}</p>
      {time && <p className="mt-4 font-serif text-5xl font-light text-ivory">{formatTime(time)}</p>}
      <h3 className="mt-3 text-3xl text-ivory">{name}</h3>
      {address && <p className="mt-1 text-ivory/70">{address}</p>}
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-champagne"
        >
          <span className="link-underline">Get directions</span>
          <span aria-hidden="true" className="transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-1">→</span>
        </a>
      )}
    </article>
  )
}

export function Celebration({ event }) {
  const root = useRef(null)
  const parts = dateParts(event.baptism_date)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        gsap.fromTo(
          q('[data-bigday]'),
          { yPercent: 18 },
          { yPercent: -18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center top', scrub: true } },
        )
        fadeUp(q('[data-eyebrow]'), root.current, { start: 'top 75%' })
        revealLines(q('[data-title]')[0], { start: 'top 80%' })
        fadeUp(q('[data-date-meta]'), q('[data-title]')[0], { start: 'top 78%', delay: 0.2 })
        fadeUp(q('[data-venue]'), q('[data-venues]')[0], { start: 'top 80%', y: 28, amount: 0.12 })

        // Timeline: the spine draws with the scroll; each stop lights up as the line reaches it.
        const list = q('[data-timeline]')[0]
        gsap.fromTo(
          q('[data-spine]'),
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 70%', end: 'bottom 70%', scrub: true } },
        )
        q('[data-stop]').forEach((stop) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: stop, start: 'top 70%', toggleActions: 'play none none reverse' } })
          tl.from(stop.querySelector('[data-dot]'), { scale: 0.4, backgroundColor: 'rgba(250,248,243,0)', duration: 0.5, ease: EASE.soft })
            .from(stop.querySelector('[data-stop-body]'), { x: -18, opacity: 0, duration: 0.8, ease: EASE.out }, 0)
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="celebration" aria-labelledby="celebration-title" className="relative z-10 overflow-hidden bg-navy px-5 py-28 text-ivory sm:px-8 lg:py-40">
      <div aria-hidden="true" className="pointer-events-none absolute -right-[20%] -top-[20%] size-[70vmax] rounded-full bg-[radial-gradient(closest-side,rgba(169,187,203,.18),transparent)]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p data-eyebrow className="text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-dusty">The Celebration</p>
            <h2 id="celebration-title" data-title className="mt-5 text-[clamp(3rem,7vw,6rem)] font-light text-ivory">
              Join us as he is welcomed into the faith
            </h2>
          </div>
          {parts && (
            <div className="flex items-end gap-5 lg:col-span-5 lg:justify-end" aria-label={`${parts.weekday}, ${parts.month} ${parts.day}, ${parts.year}`}>
              <span data-bigday aria-hidden="true" className="text-outline font-serif text-[clamp(7rem,22vw,15rem)] font-light leading-[0.8] [--stroke:rgba(233,221,200,.7)]">
                {parts.day}
              </span>
              <span data-date-meta aria-hidden="true" className="pb-3">
                <span className="block font-serif text-3xl italic">{parts.month}</span>
                <span className="block text-sm uppercase tracking-[0.3em] text-ivory/70">{parts.weekday}</span>
                <span className="block text-sm uppercase tracking-[0.3em] text-ivory/70">{parts.year}</span>
              </span>
            </div>
          )}
        </div>

        <div data-venues className="mt-16 grid gap-5 md:grid-cols-2">
          <Venue label="Baptism Ceremony" name={event.church_name} address={event.church_address} time={event.baptism_time} mapUrl={event.church_map_url} />
          {event.reception_venue && (
            <Venue label="Reception" name={event.reception_venue} address={event.reception_address} time={event.reception_time} mapUrl={event.reception_map_url} />
          )}
        </div>

        {event.schedule?.length > 0 && (
          <div className="mt-24 grid gap-10 lg:grid-cols-12">
            <h3 className="text-4xl text-ivory lg:col-span-4">The order of the day</h3>
            <ol data-timeline className="relative lg:col-span-7 lg:col-start-6">
              <span aria-hidden="true" className="absolute bottom-2 left-[7px] top-2 w-px bg-ivory/15" />
              <span data-spine aria-hidden="true" className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-champagne" />
              {event.schedule.map((item) => (
                <li key={`${item.time}-${item.title}`} data-stop className="relative grid grid-cols-[15px_1fr] gap-6 pb-12 last:pb-0">
                  <span data-dot aria-hidden="true" className="mt-2.5 size-[15px] rounded-full border border-champagne bg-champagne" />
                  <div data-stop-body className="sm:grid sm:grid-cols-[120px_1fr] sm:gap-6">
                    <p className="font-serif text-2xl text-champagne">{formatTime(item.time)}</p>
                    <div>
                      <p className="font-serif text-3xl text-ivory">{item.title}</p>
                      {item.description && <p className="mt-1 text-ivory/65">{item.description}</p>}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  )
}
