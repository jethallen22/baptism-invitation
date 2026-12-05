import { SITE_IMAGES } from '../../constants/siteImages'
import { Photo } from '../ui/Photo'

// Arched portrait of the baby for the invitation cards: the one uploaded in Event settings, else the static slot.
export function CelebrantPortrait({ event, showName = false, className = '' }) {
  return (
    <figure className={`mx-auto w-40 sm:w-48 ${className}`}>
      <Photo
        src={event.portrait_url || SITE_IMAGES.portrait.src}
        alt={`${event.baby_full_name || event.baby_name}, who will be baptised`}
        priority
        className="aspect-[4/5] rounded-t-full rounded-b-2xl border border-beige shadow-[0_20px_40px_-24px_rgba(38,56,74,.45)]"
      />
      {showName && <figcaption className="mt-3 font-script text-2xl text-gold">{event.baby_name}</figcaption>}
    </figure>
  )
}
