import { Photo } from '../../components/ui/Photo'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { GIFT_STATUS } from '../../constants/statuses'
import { formatPrice } from '../../helpers/format'

export function GiftCard({ gift, onChoose }) {
  const available = gift.gift_status === 'available'
  return (
    <article className="card group flex flex-col overflow-hidden">
      <Photo
        src={gift.image_url}
        alt={gift.name}
        className="aspect-[4/3]"
        imgClassName="transition-transform duration-500 ease-[var(--ease-out-strong)] [@media(hover:hover)]:group-hover:scale-[1.03]"
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="eyebrow">{gift.category}</p>
          <StatusBadge status={gift.gift_status} map={GIFT_STATUS} />
        </div>
        <h3 className="mt-3 text-2xl">{gift.name}</h3>
        {gift.description && <p className="mt-1 text-sm text-muted">{gift.description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
          {gift.price != null && <span className="font-serif text-xl text-navy">{formatPrice(gift.price)}</span>}
          <span className="flex-1" />
          {gift.product_url && (
            <a href={gift.product_url} target="_blank" rel="noreferrer noopener" className="btn btn-ghost btn-sm">
              View item
            </a>
          )}
          {available && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onChoose(gift)}>
              I’ll give this
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
