import { useMemo, useState } from 'react'
import { PageIntro, PageShell } from '../../components/layout/PageShell'
import { Ornament } from '../../components/ui/Ornament'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/States'
import { GIFT_CATEGORIES } from '../../constants/statuses'
import { friendlyError } from '../../helpers/errors'
import { useAsync } from '../../hooks/useAsync'
import { listGifts, listPaymentOptions } from '../../services/gifts'
import { GiftCard } from './GiftCard'
import { GiftConfirmationForm } from './GiftConfirmationForm'

export function GiftsPage() {
  const gifts = useAsync(() => listGifts(), [])
  const payments = useAsync(() => listPaymentOptions(), [])
  const [category, setCategory] = useState('All')
  const [selectedId, setSelectedId] = useState('')

  const categories = useMemo(
    () => ['All', ...GIFT_CATEGORIES.filter((c) => gifts.data?.some((g) => g.category === c))],
    [gifts.data],
  )
  const visible = (gifts.data ?? []).filter((g) => category === 'All' || g.category === category)

  function choose(gift) {
    setSelectedId(gift.id)
    document.getElementById('confirm')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <PageShell className="pb-24">
      <PageIntro eyebrow="Gift registry" title="With love & gratitude">
        Your presence and prayers are already the greatest gifts. However, for those who wish to share something
        special with our little one, we have prepared a few options below.
      </PageIntro>

      <section aria-labelledby="wishlist" className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 border-b border-beige/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="wishlist" className="text-4xl">The wishlist</h2>
          {categories.length > 2 && (
            <div role="group" aria-label="Filter by category" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={`min-h-10 whitespace-nowrap rounded-full border px-4 text-sm transition-colors ${
                    category === c ? 'border-navy bg-navy text-ivory' : 'border-beige text-charcoal hover:border-navy'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8">
          {gifts.loading ? (
            <LoadingState label="Loading the wishlist…" />
          ) : gifts.error ? (
            <ErrorState message={friendlyError(gifts.error)} onRetry={gifts.reload} />
          ) : visible.length === 0 ? (
            <EmptyState title="The wishlist is being prepared" message="Please check back soon." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((gift) => (
                <GiftCard key={gift.id} gift={gift} onChoose={choose} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="monetary" className="mx-auto mt-24 max-w-6xl px-5 sm:px-8">
        <div className="text-center">
          <Ornament className="mx-auto" />
          <h2 id="monetary" className="mt-4 text-4xl">Monetary gifts</h2>
          <p className="mx-auto mt-2 max-w-lg text-muted">
            For those who prefer, a gift toward his future can be sent through the options below.
          </p>
        </div>
        {payments.loading ? (
          <LoadingState />
        ) : payments.error ? (
          <ErrorState message={friendlyError(payments.error)} onRetry={payments.reload} />
        ) : payments.data.length === 0 ? (
          <p className="mt-8 text-center text-muted">Payment options will be shared soon.</p>
        ) : (
          <div className="mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-2">
            {payments.data.map((p) => (
              <article key={p.id} className="card p-6 text-center">
                <h3 className="text-3xl">{p.payment_method}</h3>
                <img
                  src={p.qr_image_url || '/images/qr-placeholder.svg'}
                  alt={`${p.payment_method} QR code`}
                  className="mx-auto mt-5 aspect-square w-full max-w-60 rounded-xl border border-beige object-contain"
                  loading="lazy"
                />
                {p.account_name && (
                  <p className="mt-5 text-sm">
                    <span className="text-muted">Account name</span>
                    <br />
                    <span className="font-semibold text-navy">{p.account_name}</span>
                  </p>
                )}
                {p.instructions && <p className="mt-3 text-sm text-muted">{p.instructions}</p>}
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="confirm" aria-labelledby="confirm-title" className="mx-auto mt-24 max-w-xl scroll-mt-24 px-5 sm:px-8">
        <div className="mb-8 text-center">
          <h2 id="confirm-title" className="text-4xl">Let us know</h2>
          <p className="mt-2 text-muted">Sent or bought something? Tell us so we can thank you — entirely optional.</p>
        </div>
        <GiftConfirmationForm
          gifts={gifts.data ?? []}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onDone={gifts.reload}
        />
      </section>
    </PageShell>
  )
}
