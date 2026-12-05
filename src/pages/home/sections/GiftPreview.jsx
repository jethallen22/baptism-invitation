import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Photo } from '../../../components/ui/Photo'
import { formatPrice } from '../../../helpers/format'
import { useAsync } from '../../../hooks/useAsync'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../../../lib/gsap'
import { listGifts } from '../../../services/gifts'
import { fadeUp, revealLines } from '../motion'

export function GiftPreview() {
  const root = useRef(null)
  const { data, loading } = useAsync(() => listGifts({ limit: 3 }), [])
  const gifts = data ?? []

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
        fadeUp(q('[data-intro]'), q('[data-title]')[0], { start: 'top 78%', delay: 0.15 })
        fadeUp(q('[data-gift]'), q('[data-gifts]')[0], { start: 'top 82%', y: 36, amount: 0.25 })
      })
    },
    { scope: root, dependencies: [loading], revertOnUpdate: true },
  )

  return (
    <section ref={root} id="gifts" aria-labelledby="gifts-title" className="relative z-10 bg-ivory px-5 py-28 sm:px-8 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p data-eyebrow className="eyebrow">Gift Registry</p>
            <h2 id="gifts-title" data-title className="mt-5 text-[clamp(2.8rem,6vw,5rem)] font-light">
              Your presence is gift enough
            </h2>
          </div>
          <p data-intro className="text-lg text-muted lg:col-span-5">
            For those who wish to share something special, we’ve gathered a few ideas — and a simple way to send a gift
            toward his future.
          </p>
        </div>

        {gifts.length > 0 && (
          <ul data-gifts className="mt-14 grid gap-6 sm:grid-cols-3">
            {gifts.map((g) => (
              <li key={g.id} data-gift>
                <Link to="/gifts" viewTransition className="group block">
                  <Photo
                    src={g.image_url}
                    alt={g.name}
                    className="aspect-[4/5] rounded-[18px]"
                    imgClassName="transition-transform duration-700 ease-[var(--ease-out-strong)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                  />
                  <p className="eyebrow mt-4">{g.category}</p>
                  <p className="mt-1 font-serif text-2xl text-navy">{g.name}</p>
                  {g.price != null && <p className="text-sm text-muted">{formatPrice(g.price)}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link to="/gifts" viewTransition className="btn btn-primary">View the registry</Link>
          <Link to="/gifts#monetary" viewTransition className="btn btn-ghost">Monetary gift options</Link>
        </div>
      </div>
    </section>
  )
}
