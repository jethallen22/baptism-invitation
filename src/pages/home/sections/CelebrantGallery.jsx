import { useEffect, useRef, useState } from 'react'
import { CircularCarousel } from '../../../components/ui/CircularCarousel'
import { LIMITS } from '../../../constants/limits'
import { useAsync } from '../../../hooks/useAsync'
import { useElementWidth } from '../../../hooks/useElementWidth'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../../../lib/gsap'
import { listCelebrantPhotos } from '../../../services/gallery'
import { fadeUp, revealLines } from '../motion'

const NAVY = '#26384a' // --color-navy; distant cards fade into the section background
const RING_MIN = 10 // panorama warps badly with few cards, so short lists are repeated around the ring

// The ring box; its own component so the width observer mounts with the element.
function GalleryRing({ items, name, onChange }) {
  const [ref, width] = useElementWidth()
  return (
    <div ref={ref} className="relative mx-auto mt-12 h-[400px] max-w-7xl sm:h-[520px]">
      <CircularCarousel
        items={items}
        preset="panorama"
        intro="rise"
        cardWidth={width && width < 640 ? 200 : 300}
        aspectRatio={0.75}
        gap={width && width < 640 ? 14 : 20}
        speed={10}
        momentum={0.5}
        snap={false}
        pauseOnHover={false}
        onChange={onChange}
        fadeColor={NAVY}
        ariaLabel={`Photos of ${name}`}
      />
    </div>
  )
}

// Photos uploaded in Admin → Gallery, on a ring the guest stands inside. Hidden until there are enough to form a ring.
export function CelebrantGallery({ event }) {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  const { data, loading } = useAsync(() => listCelebrantPhotos(), [])
  const photos = data ?? []
  const show = photos.length >= LIMITS.galleryMin

  useEffect(() => {
    if (!loading) ScrollTrigger.refresh() // the section's height changes once photos arrive
  }, [loading])

  useGSAP(
    () => {
      if (!show) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        fadeUp(q('[data-eyebrow]'), root.current, { start: 'top 75%' })
        revealLines(q('[data-title]')[0], { start: 'top 80%' })
        fadeUp(q('[data-intro]'), q('[data-title]')[0], { start: 'top 78%', delay: 0.15 })
      })
    },
    { scope: root, dependencies: [show], revertOnUpdate: true },
  )

  if (!show) return null

  const name = event.baby_name || 'our son'
  const base = photos.map((p) => ({ src: p.image_url, alt: p.alt_text || `A photo of ${name}`, title: p.caption || undefined }))
  const n = base.length
  // Panorama lays card indexes out right-to-left and drifts toward lower indexes, so card i shows photo (n - i % n) % n:
  // photo 1 starts in front and the ring then plays them in admin order, each new photo arriving from the right.
  const photoAt = (i) => (n - (i % n)) % n
  const items = Array.from({ length: n * Math.ceil(RING_MIN / n) }, (_, i) => base[photoAt(i)])
  const current = photos[photoAt(active)]

  return (
    <section ref={root} id="moments" aria-labelledby="moments-title" className="relative z-10 overflow-hidden bg-navy px-5 py-28 text-ivory sm:px-8 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p data-eyebrow className="text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-dusty">Little Moments</p>
            <h2 id="moments-title" data-title className="mt-5 text-[clamp(2.8rem,6vw,5rem)] font-light text-ivory">
              Watching {name} grow
            </h2>
          </div>
          <p data-intro className="text-lg text-ivory/75 lg:col-span-5">
            A few of our favourite moments so far. Drag to turn the ring, or let it drift.
          </p>
        </div>
      </div>
      <GalleryRing items={items} name={name} onChange={setActive} />
      {/* Own caption so the count reflects real photos, not the repeated cards; the carousel announces changes itself. */}
      <div aria-hidden="true" className="mt-6 text-center">
        <p className="min-h-8 font-serif text-2xl text-ivory">{current.caption}</p>
        <p className="mt-1 text-xs font-semibold tabular-nums tracking-[0.3em] text-ivory/60">
          {String(photoAt(active) + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
        </p>
      </div>
    </section>
  )
}
