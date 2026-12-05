import { useState } from 'react'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/States'
import { friendlyError } from '../../helpers/errors'
import { formatDateTime } from '../../helpers/format'
import { useAsync } from '../../hooks/useAsync'
import { deletePhoto, listAllPhotos, setPhotoApproved } from '../../services/admin'
import { downloadBlob } from '../../utils/download'

export function PhotosPage() {
  const { data, error, loading, reload, setData } = useAsync(() => listAllPhotos(), [])
  const [busyId, setBusyId] = useState(null)

  async function toggle(photo) {
    setBusyId(photo.id)
    try {
      await setPhotoApproved(photo.id, !photo.is_approved)
      setData(data.map((p) => (p.id === photo.id ? { ...p, is_approved: !p.is_approved } : p)))
    } catch (err) {
      window.alert(friendlyError(err))
    } finally {
      setBusyId(null)
    }
  }

  async function remove(photo) {
    if (!window.confirm('Permanently delete this photo? This cannot be undone.')) return
    setBusyId(photo.id)
    try {
      await deletePhoto(photo)
      setData(data.filter((p) => p.id !== photo.id))
    } catch (err) {
      window.alert(friendlyError(err))
    } finally {
      setBusyId(null)
    }
  }

  async function download(photo) {
    const blob = await fetch(photo.url).then((r) => r.blob())
    downloadBlob(blob, photo.storage_path.split('/').pop())
  }

  const hidden = (data ?? []).filter((p) => !p.is_approved).length

  return (
    <>
      <AdminHeader
        title="Photobooth"
        description={`${data?.length ?? 0} photos · ${hidden} hidden from the public gallery`}
        actions={<button type="button" className="btn btn-ghost btn-sm" onClick={reload}>Refresh</button>}
      />
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={friendlyError(error)} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title="No photos yet" message="Photos saved from the photobooth appear here." />
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {data.map((p) => (
            <li key={p.id} className={`card overflow-hidden ${p.is_approved ? '' : 'opacity-70'}`}>
              <a href={p.url} target="_blank" rel="noreferrer" className="block aspect-[4/5] bg-paper">
                <img src={p.url} alt={`Photo${p.guest_name ? ` by ${p.guest_name}` : ''}`} loading="lazy" className="size-full object-cover" />
              </a>
              <div className="space-y-3 p-3">
                <div className="text-xs">
                  <p className="font-semibold text-navy">{p.guest_name || 'Anonymous'}</p>
                  <p className="text-muted">{formatDateTime(p.created_at)}</p>
                </div>
                <label className="flex min-h-10 items-center gap-2 text-xs">
                  <input type="checkbox" checked={p.is_approved} disabled={busyId === p.id} onChange={() => toggle(p)} className="size-4 accent-navy" />
                  Visible in gallery
                </label>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-ghost btn-sm flex-1 px-2" onClick={() => download(p)}>Download</button>
                  <button type="button" className="btn btn-danger btn-sm flex-1 px-2" disabled={busyId === p.id} onClick={() => remove(p)}>Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
