import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Photo } from '../../../components/ui/Photo'
import { useAsync } from '../../../hooks/useAsync'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../../../lib/gsap'
import { listGifts, listPaymentOptions } from '../../../services/gifts'
import { fadeUp, revealLines } from '../motion'

export function GiftPreview() {
  const root = useRef(null)
  const giftsReq = useAsync(() => listGifts({ limit: 4 }), [])
  const paymentsReq = useAsync(() => listPaymentOptions(), [])
  const gifts = giftsReq.data ?? []
  const payments = paymentsReq.data ?? []
  const loading = giftsReq.loading || paymentsReq.loading

  useEffect(() => {
    if (!loading) ScrollTrigger.refresh()
  }, [loading])

  useGSAP(
    () => {
      if (loading) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root)
        const columns = q('[data-columns]')[0]
        fadeUp(q('[data-eyebrow]'), root.current, { start: 'top 75%' })
        revealLines(q('[data-title]')[0], { start: 'top 80%' })
        fadeUp(q('[data-intro]'), q('[data-title]')[0], { start: 'top 78%', delay: 0.15 })
        // Both ways to give arrive together: the list rows ripple down while the monetary panel rises beside them.
        fadeUp(q('[data-gift]'), columns, { start: 'top 82%', y: 20, amount: 0.24 })
        fadeUp(q('[data-monetary]'), columns, { start: 'top 82%', y: 28 })
      })
    },
    { scope: root, dependencies: [loading], revertOnUpdate: true },
  )

  return (
    <section ref={root} id="gifts" aria-labelledby="gifts-title" className="relative z-10 bg-paper px-5 py-28 sm:px-8 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p data-eyebrow className="eyebrow">Gift Registry</p>
            <h2 id="gifts-title" data-title className="mt-5 text-[clamp(2.8rem,6vw,5rem)] font-light">
              Your presence is gift enough
            </h2>
          </div>
          <p data-intro className="text-lg text-muted lg:col-span-5">
            If you wish to give something, choose from his wishlist or send a monetary gift toward his future by
            scanning a QR code.
          </p>
        </div>

        {/* Two matching cards: same padding, same header structure, equal height, buttons on one baseline. */}
        <div data-columns className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="card flex flex-col rounded-[24px] p-6 sm:p-8">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-dusty-deep">Wishlist</p>
            <h3 className="mt-3 font-serif text-3xl text-navy">Gifts he will treasure</h3>
            <p className="mt-2 text-muted">A few things he will use and love as he grows.</p>
            {gifts.length > 0 ? (
              <ul className="mt-6 divide-y divide-beige border-y border-beige">
                {gifts.map((g) => (
                  <li key={g.id} data-gift>
                    <Link to="/gifts" viewTransition className="group flex items-center gap-4 py-3">
                      <Photo
                        src={g.image_url}
                        alt=""
                        className="size-14 shrink-0 rounded-xl"
                        imgClassName="transition-transform duration-700 ease-[var(--ease-out-strong)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                      />
                      <div className="min-w-0">
                        <p className="eyebrow">{g.category}</p>
                        <p className="mt-0.5 font-serif text-xl leading-tight text-navy">{g.name}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              !loading && <p className="mt-6 text-muted">The wishlist will be shared soon.</p>
            )}
            <div className="mt-auto pt-6">
              <Link to="/gifts" viewTransition className="btn btn-primary">View the full wishlist</Link>
            </div>
          </div>

          <aside data-monetary aria-labelledby="monetary-title" className="flex flex-col rounded-[24px] bg-navy p-6 text-ivory sm:p-8">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-dusty">Monetary gift</p>
            <h3 id="monetary-title" className="mt-3 font-serif text-3xl text-ivory">A gift toward his future</h3>
            <p className="mt-2 text-ivory/75">Scan a QR code with your e-wallet or banking app.</p>
            {payments.length > 0 ? (
              <ul className="my-auto grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-5 py-6">
                {payments.map((p) => (
                  <li key={p.id} className="text-center">
                    <img
                      src={p.qr_image_url || '/images/qr-placeholder.svg'}
                      alt={`${p.payment_method} QR code`}
                      className="mx-auto aspect-square w-full max-w-44 rounded-xl bg-white object-contain p-2"
                      loading="lazy"
                    />
                    <p className="mt-3 font-semibold">{p.payment_method}</p>
                    {p.account_name && <p className="text-sm text-ivory/75">{p.account_name}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              !loading && <p className="my-auto py-6 text-ivory/75">Payment options will be shared soon.</p>
            )}
            <Link to="/gifts#monetary" viewTransition className="btn btn-light self-start">See payment details</Link>
          </aside>
        </div>
      </div>
    </section>
  )
}
