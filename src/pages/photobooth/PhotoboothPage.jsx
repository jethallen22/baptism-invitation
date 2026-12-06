import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { PageShell } from '../../components/layout/PageShell'
import { Spinner } from '../../components/ui/States'
import { COUNTDOWN_OPTIONS, FRAME_SIZES } from '../../constants/frameTemplates'
import { canvasToBlob, captureVideoFrame, loadFrameFonts, renderFramedPhoto } from '../../helpers/drawFrame'
import { friendlyError } from '../../helpers/errors'
import { formatEventDate } from '../../helpers/format'
import { useCamera } from '../../hooks/useCamera'
import { useEventSettings } from '../../hooks/useEventSettings'
import { uploadPhoto } from '../../services/photos'
import { downloadBlob } from '../../utils/download'
import { CameraMessage } from './CameraMessage'

// phase: 'live' | 'countdown' | 'review' | 'saving' | 'saved'
export function PhotoboothPage() {
  const { event } = useEventSettings()
  const camera = useCamera()
  const [phase, setPhase] = useState('live')
  const [seconds, setSeconds] = useState(3)
  const [tick, setTick] = useState(0)
  const [flash, setFlash] = useState(0)
  const [size, setSize] = useState(FRAME_SIZES[0].id)
  const [overlay, setOverlay] = useState(true)
  const [guestName, setGuestName] = useState('')
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const rawRef = useRef(null)
  const framedRef = useRef(null)
  const timerRef = useRef(null)

  const babyName = event?.baby_name ?? ''
  const dateText = event ? formatEventDate(event.baptism_date, { weekday: false }) : ''

  useEffect(() => {
    loadFrameFonts()
    return () => clearInterval(timerRef.current)
  }, [])

  // Re-render the framed preview whenever the frame options change.
  useEffect(() => {
    if (!rawRef.current || !['review', 'saving', 'saved'].includes(phase)) return
    const canvas = renderFramedPhoto(rawRef.current, { size, babyName, dateText, overlay })
    framedRef.current = canvas
    setPreview(canvas.toDataURL('image/jpeg', 0.85))
  }, [phase, size, overlay, babyName, dateText])

  function capture() {
    rawRef.current = captureVideoFrame(camera.videoRef.current, camera.facingMode === 'user')
    setFlash((f) => f + 1)
    setPhase('review')
    camera.stop()
  }

  function startCountdown() {
    if (phase === 'countdown') {
      clearInterval(timerRef.current)
      setPhase('live')
      return
    }
    let left = seconds
    setTick(left)
    setPhase('countdown')
    timerRef.current = setInterval(() => {
      left -= 1
      if (left <= 0) {
        clearInterval(timerRef.current)
        capture()
      } else setTick(left)
    }, 1000)
  }

  function retake() {
    setPreview(null)
    setError('')
    rawRef.current = null
    setPhase('live')
    camera.start(camera.facingMode)
  }

  const fileName = () => `${babyName || 'baptism'}-photobooth-${Date.now()}.jpg`.toLowerCase()

  async function download() {
    downloadBlob(await canvasToBlob(framedRef.current), fileName())
  }

  async function share() {
    const blob = await canvasToBlob(framedRef.current)
    const name = fileName()
    const file = new File([blob], name, { type: 'image/jpeg' })
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `${babyName}'s baptism` })
      } catch (err) {
        if (err?.name !== 'AbortError') downloadBlob(blob, name)
      }
    } else downloadBlob(blob, name)
  }

  async function save() {
    setPhase('saving')
    setError('')
    try {
      await uploadPhoto(await canvasToBlob(framedRef.current), guestName.trim())
      setPhase('saved')
    } catch (err) {
      setError(friendlyError(err, 'We could not save your photo. You can still download it.'))
      setPhase('review')
    }
  }

  const live = phase === 'live' || phase === 'countdown'
  const reviewing = !live

  return (
    <PageShell className="px-4 pb-20 pt-8 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">The photobooth</p>
            <h1 className="mt-2 text-5xl sm:text-6xl">Strike a pose for {babyName || 'him'}</h1>
          </div>
          <Link to="/photobooth/gallery" viewTransition className="btn btn-ghost self-start sm:self-auto">
            View the gallery
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Stage */}
          <div className="relative grid aspect-[4/5] max-h-[78svh] w-full place-items-center overflow-hidden rounded-[22px] bg-[radial-gradient(120%_90%_at_50%_0%,#3a4b5c,#1d2a37)] shadow-[0_40px_80px_-40px_rgba(38,56,74,.6)] sm:aspect-[4/3] lg:aspect-auto lg:h-[70svh]">
            <video
              ref={camera.videoRef}
              playsInline
              muted
              aria-label="Live camera preview"
              className={`absolute inset-0 size-full object-cover ${camera.facingMode === 'user' ? '-scale-x-100' : ''} ${
                live && camera.status === 'ready' ? 'opacity-100' : 'opacity-0'
              } transition-opacity duration-300`}
            />

            {live && camera.status === 'idle' && (
              <div className="relative max-w-sm px-6 text-center text-ivory">
                <p className="font-serif text-4xl">Ready when you are</p>
                <p className="mt-2 text-sm text-ivory/75">We’ll ask to use your camera. Photos stay on your device unless you save them to the gallery.</p>
                <button type="button" className="btn btn-light mt-6" onClick={() => camera.start('user')}>
                  Start the camera
                </button>
              </div>
            )}
            {live && camera.status === 'starting' && <Spinner className="text-ivory" />}
            {live && camera.status === 'error' && (
              <CameraMessage error={camera.error} onRetry={() => camera.start(camera.facingMode)} />
            )}

            {phase === 'countdown' && (
              <div aria-live="assertive" className="pointer-events-none absolute inset-0 grid place-items-center">
                <span key={tick} className="count-tick font-serif text-[9rem] leading-none text-ivory drop-shadow-lg sm:text-[12rem]">
                  {tick}
                </span>
              </div>
            )}

            {reviewing && preview && (
              <img src={preview} alt="Your framed photo" className="page-enter absolute inset-0 m-auto max-h-full max-w-full object-contain p-4" />
            )}

            {flash > 0 && <div key={flash} className="camera-flash pointer-events-none absolute inset-0 bg-white" aria-hidden="true" />}

            {/* Shutter bar */}
            {live && camera.status === 'ready' && (
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-6 bg-gradient-to-t from-black/45 to-transparent px-4 pb-6 pt-16">
                {camera.canSwitch && (
                  <button
                    type="button"
                    onClick={camera.switchCamera}
                    disabled={phase === 'countdown'}
                    className="grid size-12 place-items-center rounded-full bg-white/15 text-ivory backdrop-blur hover:bg-white/25"
                    aria-label="Switch camera"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 8h3l2-3h6l2 3h3v11H4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                      <path d="M9 13a3 3 0 0 1 5-2.2M15 13a3 3 0 0 1-5 2.2M14 9.5v1.5h-1.5M10 16.5V15h1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  onClick={startCountdown}
                  className="grid size-20 place-items-center rounded-full border-4 border-ivory/90 transition-transform duration-150 active:scale-95"
                  aria-label={phase === 'countdown' ? 'Cancel countdown' : `Take photo in ${seconds} seconds`}
                >
                  <span className={`block rounded-full bg-ivory transition-all duration-200 ${phase === 'countdown' ? 'size-7 rounded-md' : 'size-14'}`} />
                </button>
                {camera.canSwitch && <span className="size-12" aria-hidden="true" />}
              </div>
            )}
          </div>

          {/* Controls */}
          <aside className="card space-y-7 p-6" aria-label="Photo options">
            {live ? (
              <>
                <fieldset>
                  <legend className="field-label">Timer</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {COUNTDOWN_OPTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={seconds === s}
                        onClick={() => setSeconds(s)}
                        disabled={phase === 'countdown'}
                        className={`min-h-12 rounded-xl border font-serif text-2xl transition-colors ${
                          seconds === s ? 'border-navy bg-navy text-ivory' : 'border-beige hover:border-navy'
                        }`}
                      >
                        {s}s
                      </button>
                    ))}
                  </div>
                </fieldset>
                <p className="text-sm text-muted">
                  Press the shutter, then gather everyone in. Choose a size for your feed or story after the photo is taken.
                </p>
              </>
            ) : phase === 'saved' ? (
              <div role="status" className="page-enter text-center">
                <p className="font-serif text-3xl text-navy">Saved to the gallery</p>
                <p className="mt-2 text-sm text-muted">Thank you for the memory.</p>
                <div className="mt-6 grid gap-3">
                  <button type="button" className="btn btn-primary" onClick={retake}>Take another</button>
                  <Link to="/photobooth/gallery" viewTransition className="btn btn-ghost">See the gallery</Link>
                  <button type="button" className="btn btn-ghost" onClick={download}>Download again</button>
                </div>
              </div>
            ) : (
              <>
                <fieldset>
                  <legend className="field-label">Size</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {FRAME_SIZES.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={size === f.id}
                        onClick={() => setSize(f.id)}
                        disabled={phase === 'saving'}
                        className={`min-h-14 rounded-xl border px-3 py-2 transition-colors ${
                          size === f.id ? 'border-navy bg-navy text-ivory' : 'border-beige hover:border-navy'
                        }`}
                      >
                        <span className="block font-serif text-2xl leading-none">{f.label}</span>
                        <span className={`mt-1 block text-xs ${size === f.id ? 'text-ivory/75' : 'text-muted'}`}>{f.hint}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" checked={overlay} onChange={(e) => setOverlay(e.target.checked)} className="size-4 accent-navy" />
                  Decorative flourish
                </label>
                <div>
                  <label htmlFor="pb-name" className="field-label">
                    Your name <span className="font-normal text-muted">(optional, for the gallery)</span>
                  </label>
                  <input id="pb-name" className="field-input" value={guestName} onChange={(e) => setGuestName(e.target.value)} maxLength={80} />
                </div>
                {error && <p role="alert" className="rounded-lg bg-danger/8 px-4 py-3 text-sm text-danger">{error}</p>}
                <div className="grid gap-3">
                  <button type="button" className="btn btn-primary" onClick={save} disabled={phase === 'saving'}>
                    {phase === 'saving' ? <Spinner /> : 'Save to the gallery'}
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={download}>Download</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={share}>Share</button>
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={retake} disabled={phase === 'saving'}>
                    Retake
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>
    </PageShell>
  )
}
