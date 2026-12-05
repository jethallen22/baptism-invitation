import { useRef } from 'react'
import { OliveSprig } from '../../../components/ui/OliveSprig'
import { Photo } from '../../../components/ui/Photo'
import { PawPrint, TeddyBear } from '../../../components/ui/TeddyBear'
import { SITE_IMAGES } from '../../../constants/siteImages'
import { formatEventDate } from '../../../helpers/format'
import { EASE, gsap, MOTION_OK, useGSAP } from '../../../lib/gsap'
import { fadeUp, revealLines } from '../motion'

export function LittleBlessing({ event }) {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        // The rising water line: a dome above the section flattens as it reaches the top.
        // Grows as the section enters, then flattens as it reaches the top.
        gsap.to(q('[data-dome]'), {
          keyframes: { scaleY: [0, 1, 0], easeEach: 'sine.inOut' },
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 10%', scrub: true },
        })
        // Portrait reveal, one gesture: the arch wipes open while both frame lines draw up its sides,
        // the sparkle lands where the lines meet, and the bear peeks up and waves as the frame settles.
        const reveal = gsap.timeline({ scrollTrigger: { trigger: q('[data-portrait]')[0], start: 'top 78%', once: true } })
        reveal
          .fromTo(q('[data-portrait]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: EASE.inOut }, 0)
          .fromTo(q('[data-frame-line="outer"]'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.5, ease: EASE.inOut }, 0.1)
          .fromTo(q('[data-frame-line="inner"]'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: EASE.inOut }, 0.22)
          .fromTo(q('[data-frame-dot]'), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: EASE.soft }, 0.1)
          .fromTo(
            q('[data-sparkle]'),
            { opacity: 0, scale: 0.6, rotate: -60 },
            { opacity: 1, scale: 1, rotate: 0, transformOrigin: '50% 50%', duration: 0.6, ease: EASE.pop },
            1.3,
          )
          .fromTo(
            q('[data-bear]'),
            { opacity: 0, yPercent: 35, rotate: 10 },
            { opacity: 1, yPercent: 0, rotate: 0, transformOrigin: '50% 100%', duration: 0.8, ease: EASE.pop },
            1.15,
          )
          // two hellos from the shoulder; yoyo with an odd repeat ends back at rest
          .to(q('[data-bear-paw]'), { rotate: -22, svgOrigin: '104 120', duration: 0.22, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 1.75)
        gsap.fromTo(
          q('[data-portrait] [data-photo-inner]'),
          { scale: 1.22 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: q('[data-portrait]')[0], start: 'top bottom', end: 'bottom top', scrub: true } },
        )
        gsap.fromTo(
          q('[data-detail]'),
          { yPercent: 30 },
          { yPercent: -25, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
        gsap.fromTo(
          q('[data-sprig]'),
          { rotate: -8, y: 40 },
          { rotate: 6, y: -40, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
        fadeUp(q('[data-eyebrow]'), q('[data-copy]')[0], { start: 'top 80%' })
        revealLines(q('[data-name]')[0], { start: 'top 82%' })
        fadeUp(q('[data-copy-fade]'), q('[data-copy-fade]')[0], { start: 'top 85%', amount: 0.35, delay: 0.15 })
        revealLines(q('[data-verse]')[0], { start: 'top 85%', stagger: 0.08 })
        fadeUp(q('[data-verse-ref]'), q('[data-verse]')[0], { start: 'top 80%', delay: 0.4 })
        // Little footsteps after the sign-off, left to right, gaps easing slightly like a toddling walk.
        gsap.from(q('[data-paw]'), {
          opacity: 0,
          y: 6,
          scale: 0.8,
          duration: 0.45,
          delay: 0.45,
          ease: EASE.soft,
          stagger: { amount: 0.55, ease: 'power1.out' },
          scrollTrigger: { trigger: q('[data-paws]')[0], start: 'top 88%', once: true },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="blessing" aria-labelledby="blessing-title" className="relative z-10 bg-ivory px-5 pb-28 pt-20 sm:px-8 lg:pb-40 lg:pt-28">
      <div data-dome aria-hidden="true" className="absolute inset-x-0 bottom-full h-[28vh] origin-bottom" style={{ transform: 'scaleY(0)' }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
          <path d="M0 100C18 4 82 4 100 100Z" fill="#FAF8F3" />
        </svg>
      </div>

      <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-12 lg:gap-10">
        <figure className="bear-hover relative lg:col-span-6 lg:col-start-1">
          {/* 4:5 box so the 400×500 frame art scales without distortion */}
          <div className="relative mx-auto aspect-[4/5] w-[86%] lg:w-full">
            <div data-portrait className="absolute inset-x-[4%] inset-y-[3.2%] overflow-hidden rounded-b-[16px] rounded-t-[999px]">
              <Photo src={event.portrait_url || SITE_IMAGES.portrait.src} alt={SITE_IMAGES.portrait.alt} className="absolute inset-0" priority />
            </div>
            <svg viewBox="0 0 400 500" aria-hidden="true" fill="none" className="pointer-events-none absolute inset-0 size-full overflow-visible">
              <g stroke="#b89e74" strokeLinecap="round">
                {/* each ring is two halves drawn from the base up to the apex */}
                <path data-frame-line="outer" pathLength="1" strokeWidth="1.3" d="M200 498H28Q2 498 2 472V200A198 198 0 0 1 200 2" />
                <path data-frame-line="outer" pathLength="1" strokeWidth="1.3" d="M200 498H372Q398 498 398 472V200A198 198 0 0 0 200 2" />
                <path data-frame-line="inner" pathLength="1" strokeWidth="0.9" strokeOpacity="0.55" d="M200 491H29Q9 491 9 471V200A191 191 0 0 1 200 9" />
                <path data-frame-line="inner" pathLength="1" strokeWidth="0.9" strokeOpacity="0.55" d="M200 491H371Q391 491 391 471V200A191 191 0 0 0 200 9" />
              </g>
              <circle data-frame-dot cx="200" cy="494.5" r="2.6" fill="#b89e74" />
              <g data-sparkle>
                <circle cx="200" cy="4" r="11" fill="#faf8f3" />
                <path d="M200-9Q201.6 2.4 213 4Q201.6 5.6 200 17Q198.4 5.6 187 4Q198.4 2.4 200-9Z" fill="#b89e74" />
              </g>
            </svg>
            <div data-bear className="absolute -bottom-[3%] -right-[5%] w-[27%]">
              <TeddyBear className="w-full drop-shadow-[0_10px_14px_rgba(38,56,74,.18)]" />
            </div>
          </div>
          <div data-sprig className="absolute -left-2 top-[12%] w-16 sm:w-20 lg:-left-12">
            <OliveSprig />
          </div>
        </figure>

        <div data-copy className="lg:col-span-5 lg:col-start-8 lg:pt-24">
          <p data-eyebrow className="eyebrow">Our Little Blessing</p>
          <h2 id="blessing-title" data-name className="mt-5 text-[clamp(3rem,7vw,5.6rem)] font-light">
            {event.baby_full_name}
          </h2>
          {event.birth_date && (
            <p data-copy-fade className="mt-5 text-[0.78rem] font-semibold uppercase tracking-[0.26em] text-muted">
              Born {formatEventDate(event.birth_date, { weekday: false })}
            </p>
          )}
          {event.parents_message && (
            <p data-copy-fade className="mt-8 font-serif text-[1.6rem] italic leading-snug text-charcoal">
              {event.parents_message}
            </p>
          )}
          <div className="mt-5 flex items-center gap-4">
            <p data-copy-fade className="font-script text-4xl text-gold">With all our love</p>
            <span data-paws aria-hidden="true" className="flex items-center gap-2 text-gold/75">
              {[-6, 6, -6, 6].map((offset, i) => (
                <span key={i} data-paw style={{ translate: `0 ${offset}px` }}>
                  <PawPrint className="size-[1.375rem] rotate-90" />
                </span>
              ))}
            </span>
          </div>

          {event.bible_verse && (
            <blockquote className="relative mt-14 border-t border-beige pt-10">
              <span aria-hidden="true" className="absolute -top-1 left-0 font-serif text-7xl leading-none text-champagne">“</span>
              <p data-verse className="font-serif text-2xl leading-relaxed text-navy">
                {event.bible_verse}
              </p>
              {event.bible_verse_ref && (
                <footer data-verse-ref className="mt-4 text-[0.75rem] font-semibold uppercase tracking-[0.26em] text-muted">
                  {event.bible_verse_ref}
                </footer>
              )}
            </blockquote>
          )}
        </div>
      </div>
    </section>
  )
}
