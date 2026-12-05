import { useRef } from 'react'
import { OliveSprig } from '../../../components/ui/OliveSprig'
import { Photo } from '../../../components/ui/Photo'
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
        // Portrait: arch wipes open from the bottom, then the photo settles as you read.
        gsap.fromTo(
          q('[data-portrait]'),
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: EASE.inOut, scrollTrigger: { trigger: q('[data-portrait]')[0], start: 'top 78%', once: true } },
        )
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
        <figure className="relative lg:col-span-6 lg:col-start-1">
          <div data-portrait className="relative mx-auto aspect-[4/5] w-[86%] overflow-hidden rounded-b-[24px] rounded-t-[999px] lg:w-full">
            <Photo src={SITE_IMAGES.portrait.src} alt={SITE_IMAGES.portrait.alt} className="absolute inset-0" priority />
          </div>
          <div data-detail className="absolute -bottom-10 right-0 w-[38%] overflow-hidden rounded-[18px] border-[6px] border-ivory shadow-[0_24px_50px_-24px_rgba(38,56,74,.45)] lg:-right-10">
            <Photo src={SITE_IMAGES.detail.src} alt={SITE_IMAGES.detail.alt} className="aspect-[3/4]" />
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
          <p data-copy-fade className="mt-5 font-script text-4xl text-gold">With all our love</p>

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
