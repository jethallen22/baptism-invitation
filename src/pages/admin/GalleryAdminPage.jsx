import { useState } from 'react'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { Field } from '../../components/ui/Field'
import { EmptyState, ErrorState, LoadingState, Spinner } from '../../components/ui/States'
import { LIMITS } from '../../constants/limits'
import { friendlyError } from '../../helpers/errors'
import { validateImageFile } from '../../helpers/validation'
import { useAsync } from '../../hooks/useAsync'
import { deleteCelebrantPhoto, saveCelebrantPhoto, uploadPublicImage } from '../../services/admin'
import { listCelebrantPhotos } from '../../services/gallery'

function PhotoRow({ photo, index, total, onMove, onSaved, onDeleted }) {
  const [v, setV] = useState({ caption: photo.caption ?? '', alt_text: photo.alt_text ?? '' })
  const [state, setState] = useState({ busy: false, error: '', saved: false })
  const dirty = v.caption !== (photo.caption ?? '') || v.alt_text !== (photo.alt_text ?? '')
  const set = (k) => (e) => {
    setV((s) => ({ ...s, [k]: e.target.value }))
    setState((s) => ({ ...s, saved: false }))
  }

  async function onSave(e) {
    e.preventDefault()
    setState({ busy: true, error: '', saved: false })
    try {
      const row = await saveCelebrantPhoto(photo.id, { caption: v.caption.trim() || null, alt_text: v.alt_text.trim() || null })
      onSaved(row)
      setState({ busy: false, error: '', saved: true })
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, 'Could not save.'), saved: false })
    }
  }

  async function onDelete() {
    if (!window.confirm('Remove this photo from the gallery?')) return
    setState({ busy: true, error: '', saved: false })
    try {
      await deleteCelebrantPhoto(photo.id)
      onDeleted(photo.id)
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, 'Could not delete.'), saved: false })
    }
  }

  return (
    <li>
      <form onSubmit={onSave} className="card grid gap-5 p-4 sm:grid-cols-[96px_1fr_auto] sm:items-start" noValidate>
        <img src={photo.image_url} alt="" className="aspect-[3/4] w-24 rounded-lg bg-champagne object-cover" loading="lazy" />
        <div className="grid gap-4">
          <Field label="Caption" optional>
            <input value={v.caption} onChange={set('caption')} maxLength={LIMITS.captionMax} placeholder="First smile" />
          </Field>
          <Field label="Description for screen readers" optional>
            <input value={v.alt_text} onChange={set('alt_text')} maxLength={LIMITS.altMax} placeholder="Elias smiling in his crib" />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn btn-primary btn-sm" disabled={!dirty || state.busy}>
              {state.busy ? <Spinner /> : 'Save'}
            </button>
            {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
            {state.saved && <p role="status" className="text-sm text-sage-deep">Saved</p>}
          </div>
        </div>
        <div className="flex gap-1 sm:flex-col">
          <button type="button" className="btn btn-ghost btn-sm px-3" disabled={index === 0 || state.busy} onClick={() => onMove(index, -1)} aria-label="Move earlier">↑</button>
          <button type="button" className="btn btn-ghost btn-sm px-3" disabled={index === total - 1 || state.busy} onClick={() => onMove(index, 1)} aria-label="Move later">↓</button>
          <button type="button" className="btn btn-danger btn-sm px-3" disabled={state.busy} onClick={onDelete} aria-label="Remove photo">×</button>
        </div>
      </form>
    </li>
  )
}

export function GalleryAdminPage() {
  const { data, error, loading, reload, setData } = useAsync(() => listCelebrantPhotos(), [])
  const [upload, setUpload] = useState({ busy: false, done: 0, total: 0, error: '' })
  const photos = data ?? []
  const room = LIMITS.galleryMax - photos.length

  async function onAdd(e) {
    const files = [...(e.target.files ?? [])]
    e.target.value = '' // so picking the same files again still fires onChange
    if (!files.length) return
    const picked = files.slice(0, room)
    const errors = files.length > room ? [`Only ${LIMITS.galleryMax} photos fit in the gallery, so ${files.length - room} were skipped.`] : []
    let order = photos.reduce((max, p) => Math.max(max, p.sort_order), -1)
    const added = []
    setUpload({ busy: true, done: 0, total: picked.length, error: '' })
    // one at a time: keeps the order you picked them in and avoids a burst of large uploads on a phone
    for (const file of picked) {
      const problem = validateImageFile(file)
      if (problem) {
        errors.push(`${file.name}: ${problem}`)
      } else {
        try {
          const image_url = await uploadPublicImage('site-assets', file)
          added.push(await saveCelebrantPhoto(null, { image_url, sort_order: ++order }))
        } catch (err) {
          errors.push(`${file.name}: ${friendlyError(err, 'Upload failed.')}`)
        }
      }
      setUpload((u) => ({ ...u, done: u.done + 1 }))
    }
    setData([...photos, ...added])
    setUpload({ busy: false, done: 0, total: 0, error: errors.join(' ') })
  }

  async function onMove(index, delta) {
    const next = [...photos]
    ;[next[index], next[index + delta]] = [next[index + delta], next[index]]
    const renumbered = next.map((p, i) => ({ ...p, sort_order: i }))
    setData(renumbered)
    try {
      const changed = renumbered.filter((p) => p.sort_order !== photos.find((o) => o.id === p.id).sort_order)
      await Promise.all(changed.map((p) => saveCelebrantPhoto(p.id, { sort_order: p.sort_order })))
    } catch (err) {
      setUpload((u) => ({ ...u, error: friendlyError(err, 'Could not reorder.') }))
      reload()
    }
  }

  const replace = (row) => setData(photos.map((p) => (p.id === row.id ? row : p)))
  const remove = (id) => setData(photos.filter((p) => p.id !== id))

  const addButton = (
    <label className={`btn btn-primary cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-dusty has-[:focus-visible]:ring-offset-2 ${upload.busy || room <= 0 ? 'pointer-events-none opacity-50' : ''}`}>
      {upload.busy ? `Uploading ${Math.min(upload.done + 1, upload.total)} of ${upload.total}…` : 'Add photos'}
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={onAdd} disabled={upload.busy || room <= 0} className="sr-only" />
    </label>
  )

  return (
    <>
      <AdminHeader
        title="Gallery"
        description={`Photos of the celebrant in the homepage carousel. It appears once there are at least ${LIMITS.galleryMin} (6 or more looks best) and holds up to ${LIMITS.galleryMax}. Large photos are resized automatically.`}
        actions={!loading && !error && addButton}
      />
      {upload.error && <p role="alert" className="mb-4 text-sm text-danger">{upload.error}</p>}
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={friendlyError(error)} onRetry={reload} />
      ) : photos.length === 0 ? (
        <EmptyState title="No photos yet" message={`Add at least ${LIMITS.galleryMin} photos to show the gallery on the homepage.`} />
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">
            {photos.length} of {LIMITS.galleryMax} photos
            {photos.length < LIMITS.galleryMin && ` · add ${LIMITS.galleryMin - photos.length} more to show the gallery`}
          </p>
          <ol className="max-w-3xl space-y-4">
            {photos.map((p, i) => (
              <PhotoRow key={p.id} photo={p} index={i} total={photos.length} onMove={onMove} onSaved={replace} onDeleted={remove} />
            ))}
          </ol>
        </>
      )}
    </>
  )
}
