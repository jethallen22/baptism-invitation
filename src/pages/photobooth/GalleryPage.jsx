import { useState } from 'react'
import { Link } from 'react-router'
import { PageIntro, PageShell } from '../../components/layout/PageShell'
import { Dialog } from '../../components/ui/Dialog'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/States'
import { friendlyError } from '../../helpers/errors'
import { useAsync } from '../../hooks/useAsync'
import { listApprovedPhotos } from '../../services/photos'

export function GalleryPage() {
  const { data, error, loading, reload } = useAsync(() => listApprovedPhotos(), [])
  const [active, setActive] = useState(null)

  return (
    <PageShell className="pb-24">
      <PageIntro eyebrow="Photobooth gallery" title="Moments from the day">
        Every smile, every hug — captured by our guests.
      </PageIntro>
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {loading ? (
          <LoadingState label="Loading photos…" />
        ) : error ? (
          <ErrorState message={friendlyError(error)} onRetry={reload} />
        ) : data.length === 0 ? (
          <EmptyState title="No photos yet" message="Be the first to add one.">
            <Link to="/photobooth" viewTransition className="btn btn-primary">Open the photobooth</Link>
          </EmptyState>
        ) : (
          <ul className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
            {data.map((photo) => (
              <li key={photo.id} className="mb-3 break-inside-avoid sm:mb-4">
                <button
                  type="button"
                  onClick={() => setActive(photo)}
                  className="group block w-full overflow-hidden rounded-xl border border-beige/70 bg-paper"
                  aria-label={`Open photo${photo.guest_name ? ` by ${photo.guest_name}` : ''}`}
                >
                  <img
                    src={photo.url}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full transition-transform duration-500 ease-[var(--ease-out-strong)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Dialog open={Boolean(active)} onClose={() => setActive(null)} title={active?.guest_name ? `From ${active.guest_name}` : 'A moment'} wide>
        {active && (
          <>
            <img src={active.url} alt={active.guest_name ? `Photo by ${active.guest_name}` : 'Photobooth photo'} className="mx-auto max-h-[65vh] rounded-xl" />
            <a href={active.url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm mt-5">
              Download
            </a>
          </>
        )}
      </Dialog>
    </PageShell>
  )
}
