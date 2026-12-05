import { useRef } from 'react'
import { Photo } from '../../../components/ui/Photo'
import { SITE_IMAGES } from '../../../constants/siteImages'
import { EASE, gsap, MOTION_OK, useGSAP } from '../../../lib/gsap'

const ROWS = [
  { word: 'Faith', outline: true, from: 12, to: -28 },
  { word: 'Hope', outline: false, from: -30, to: 8 },
  { word: 'Love', outline: true, from: 6, to: -34 },
]

export function DayToRemember({ event }) {
  const root = useRef(null)
  const [a, b, c] = SITE_IMAGES.moments

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=190%', pin: true, scrub: 0.8 },
        })
        // Layered words drift at different speeds and directions for the whole scene.
        q('[data-row]').forEach((row, i) => {
          tl.fromTo(row, { xPercent: ROWS[i].from }, { xPercent: ROWS[i].to, duration: 1 }, 0)
        })
        // Three images wipe open one after another, each from a different edge.
        tl.fromTo(q('[data-frame="b"]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.32, ease: EASE.inOut }, 0.02)
          .fromTo(q('[data-frame="b"] [data-photo-inner]'), { scale: 1.35 }, { scale: 1, duration: 0.6 }, 0.02)
          .fromTo(q('[data-frame="a"]'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3, ease: EASE.inOut }, 0.22)
          .fromTo(q('[data-frame="a"] [data-photo-inner]'), { scale: 1.3 }, { scale: 1, duration: 0.55 }, 0.22)
          .fromTo(q('[data-frame="c"]'), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3, ease: EASE.inOut }, 0.42)
          .fromTo(q('[data-frame="c"] [data-photo-inner]'), { scale: 1.3 }, { scale: 1, duration: 0.5 }, 0.42)
          .from(q('[data-closing]'), { y: 30, opacity: 0, duration: 0.22, stagger: 0.06, ease: EASE.soft }, 0.68)
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="remember-title" className="relative z-10 overflow-hidden bg-paper">
      <div className="relative flex h-svh min-h-[640px] flex-col justify-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-[2vh] select-none">
          {ROWS.map((row) => (
            <p
              key={row.word}
              data-row
              className={`whitespace-nowrap font-serif text-[clamp(6rem,24vw,22rem)] font-light italic leading-[0.85] ${
                row.outline ? 'text-outline [--stroke:rgba(38,56,74,.28)]' : 'text-champagne'
              }`}
            >
              {row.word} · {row.word} · {row.word} · {row.word}
            </p>
          ))}
        </div>

        {/* Frame sizes are capped by screen height too, so on wide-but-short screens the top-left photo
            ends above the text block (66svh - 228px keeps its bottom clear of the ~280px text area), and the
            centre photo sits just right of centre so it clears the text column. */}
        <div className="pointer-events-none absolute inset-0">
          <div data-frame="a" className="absolute left-[5%] top-[10%] w-[42%] overflow-hidden rounded-[18px] shadow-[0_30px_60px_-30px_rgba(38,56,74,.45)] sm:left-[8%] sm:top-[12%] sm:w-[min(24vw,calc(66svh_-_228px))]">
            <Photo src={a.src} alt={a.alt} className="aspect-[3/4]" />
          </div>
          <div data-frame="b" className="absolute left-1/2 top-1/2 w-[56%] sm:left-[54%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-t-[999px] rounded-b-[20px] shadow-[0_40px_80px_-30px_rgba(38,56,74,.5)] sm:w-[min(28vw,56svh)]">
            <Photo src={b.src} alt={b.alt} className="aspect-[4/5]" />
          </div>
          <div data-frame="c" className="absolute right-[5%] top-[7%] w-[34%] sm:top-auto overflow-hidden rounded-[18px] shadow-[0_30px_60px_-30px_rgba(38,56,74,.45)] sm:bottom-[12%] sm:right-[8%] sm:w-[min(20vw,36svh)]">
            <Photo src={c.src} alt={c.alt} className="aspect-square" />
          </div>
        </div>

        <div className="relative mt-auto px-5 pb-8 sm:absolute sm:bottom-10 sm:left-[8%] sm:max-w-xs sm:px-0 sm:pb-0 xl:max-w-sm">
          <div className="rounded-2xl bg-paper/85 p-5 backdrop-blur-sm lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <p data-closing className="eyebrow">A Day to Remember</p>
            <h2 id="remember-title" data-closing className="mt-3 text-4xl xl:text-5xl">
              Washed in water, wrapped in light
            </h2>
            <p data-closing className="mt-3 text-muted">
              On this day {event.baby_name} is welcomed into the family of faith — held by everyone who loves him, and by a love greater still.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
