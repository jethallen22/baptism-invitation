import { useEffect, useRef } from 'react'
import { Photo } from '../../../components/ui/Photo'
import { Ornament } from '../../../components/ui/Ornament'
import { useAsync } from '../../../hooks/useAsync'
import { EASE, gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../../../lib/gsap'
import { getPublicGodparents } from '../../../services/invitations'
import { fadeUp, revealLines } from '../motion'

export function Godparents() {
  const root = useRef(null)
  const { data, loading, error } = useAsync(() => getPublicGodparents(), [])
  const godparents = data ?? []

  useEffect(() => {
    if (!loading) ScrollTrigger.refresh()
  }, [loading])

  useGSAP(
    () => {
      if (loading) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        fadeUp(q('[data-eyebrow]'), root.current, { start: 'top 75%' })
        revealLines(q('[data-title]')[0], { start: 'top 80%' })
        fadeUp(q('[data-intro]'), q('[data-title]')[0], { start: 'top 78%', delay: 0.2 })
        if (q('[data-portrait]').length) {
          gsap.fromTo(
            q('[data-portrait]'),
            { clipPath: 'circle(0% at 50% 60%)' },
            {
              clipPath: 'circle(75% at 50% 60%)',
              duration: 1.4,
              ease: EASE.inOut,
              stagger: { amount: 0.3, ease: 'power2.out' },
              scrollTrigger: { trigger: q('[data-cards]')[0], start: 'top 80%', once: true },
            },
          )
          fadeUp(q('[data-gp-name]'), q('[data-cards]')[0], { start: 'top 80%', delay: 0.45, amount: 0.3 })
        }
      })
    },
    { scope: root, dependencies: [loading], revertOnUpdate: true },
  )

  return (
    <section ref={root} id="godparents" aria-labelledby="godparents-title" className="relative z-10 bg-ivory px-5 py-28 sm:px-8 lg:py-40">
      <div className="mx-auto max-w-6xl text-center">
        <p data-eyebrow className="eyebrow">Meet Our Godparents</p>
        <h2 id="godparents-title" data-title className="mx-auto mt-5 max-w-3xl text-[clamp(2.8rem,6vw,5rem)] font-light">
          Chosen with love to walk beside him
        </h2>
        <p data-intro className="mx-auto mt-6 max-w-xl text-lg text-muted">
          A godparent promises to pray for him, to teach by example, and to stand beside him in faith all his life. We
          could not imagine anyone better.
        </p>

        <div data-cards className="mt-16 min-h-40">
          {loading ? null : error || godparents.length === 0 ? (
            <div className="mx-auto max-w-md">
              <Ornament className="mx-auto" />
              <p className="mt-5 font-serif text-2xl italic text-navy">Our godparents will be introduced soon.</p>
            </div>
          ) : (
            <ul className="flex flex-wrap justify-center gap-x-10 gap-y-14">
              {godparents.map((g) => (
                <li key={g.godparent_name} className="w-[min(100%,240px)]">
                  <div data-portrait className="mx-auto aspect-[3/4] w-full overflow-hidden rounded-t-[999px] rounded-b-[16px]">
                    {g.portrait_url ? (
                      <Photo src={g.portrait_url} alt={`Portrait of ${g.godparent_name}`} className="size-full" />
                    ) : (
                      <div className="grid size-full place-items-center bg-[radial-gradient(90%_70%_at_50%_20%,#fffdf8,#e9ddc8)]">
                        <span className="font-serif text-7xl font-light text-navy/70">{g.godparent_name[0]}</span>
                      </div>
                    )}
                  </div>
                  <div data-gp-name>
                    <p className="mt-5 font-serif text-3xl text-navy">{g.godparent_name}</p>
                    <p className="eyebrow mt-1">Godparent</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
