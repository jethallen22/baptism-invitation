import { useEffect } from 'react'
import { Footer } from '../../components/layout/Footer'
import { SiteHeader } from '../../components/layout/SiteHeader'
import { ErrorState } from '../../components/ui/States'
import { friendlyError } from '../../helpers/errors'
import { useEventSettings } from '../../hooks/useEventSettings'
import { useFontsReady } from '../../hooks/useFontsReady'
import { useLenis } from '../../hooks/useLenis'
import { ScrollTrigger } from '../../lib/gsap'
import { CelebrantGallery } from './sections/CelebrantGallery'
import { Celebration } from './sections/Celebration'
import { Closing } from './sections/Closing'
import { DayToRemember } from './sections/DayToRemember'
import { GiftPreview } from './sections/GiftPreview'
import { Hero } from './sections/Hero'
import { InvitationPaths } from './sections/InvitationPaths'
import { LittleBlessing } from './sections/LittleBlessing'

function Splash() {
  return (
    <div role="status" aria-label="Loading the invitation" className="grid h-svh place-items-center bg-ivory">
      <svg viewBox="0 0 40 52" className="h-12 w-9 text-gold" aria-hidden="true" fill="none">
        <path d="M20 2c10 14 17 24 17 33a17 17 0 0 1-34 0C3 26 10 16 20 2z" stroke="currentColor" strokeWidth="1.2">
          <animate attributeName="opacity" values=".35;1;.35" dur="1.8s" repeatCount="indefinite" />
        </path>
      </svg>
    </div>
  )
}

export function HomePage() {
  const { event, error, loading, reload } = useEventSettings()
  const fontsReady = useFontsReady()
  const scrollTo = useLenis()
  const ready = !loading && fontsReady && event

  // Images and late content change section heights; re-measure scroll positions once they settle.
  useEffect(() => {
    if (!ready) return
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    const t = setTimeout(refresh, 600)
    return () => {
      window.removeEventListener('load', refresh)
      clearTimeout(t)
    }
  }, [ready])

  if (error)
    return (
      <>
        <SiteHeader />
        <main id="main" className="px-5 py-24">
          <ErrorState title="The invitation could not load" message={friendlyError(error)} onRetry={reload} />
        </main>
      </>
    )
  if (!ready) return <Splash />

  return (
    <>
      <div className="page-enter" style={{ animationDelay: '1.6s' }}>
        <SiteHeader babyName={event.baby_name} overlay />
      </div>
      <main id="main">
        <Hero event={event} onExplore={scrollTo} />
        <LittleBlessing event={event} />
        <Celebration event={event} />
        <DayToRemember event={event} />
        <InvitationPaths />
        <GiftPreview />
        <CelebrantGallery event={event} />
        <Closing event={event} />
      </main>
      <div className="relative z-10">
        <Footer event={event} />
      </div>
    </>
  )
}
