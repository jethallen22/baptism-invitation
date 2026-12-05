import { useState } from 'react'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { Field } from '../../components/ui/Field'
import { ImageDropzone } from '../../components/ui/ImageDropzone'
import { ErrorState, LoadingState, Spinner } from '../../components/ui/States'
import { friendlyError } from '../../helpers/errors'
import { validateImageFile } from '../../helpers/validation'
import { useAsync } from '../../hooks/useAsync'
import { uploadPublicImage } from '../../services/admin'
import { getEventSettings, updateEventSettings } from '../../services/event'

const TEXT_FIELDS = [
  ['baby_name', 'Baby’s first name (used in headings)', 'input'],
  ['baby_full_name', 'Baby’s full name', 'input'],
  ['event_title', 'Event title', 'input'],
  ['church_name', 'Church name', 'input'],
  ['church_address', 'Church address', 'input'],
  ['church_map_url', 'Church map link (optional, otherwise built from the address)', 'input'],
  ['reception_venue', 'Reception venue', 'input'],
  ['reception_address', 'Reception address', 'input'],
  ['reception_map_url', 'Reception map link (optional)', 'input'],
  ['event_description', 'Invitation message', 'textarea'],
  ['parents_message', 'Message from the parents', 'textarea'],
  ['bible_verse', 'Bible verse', 'textarea'],
  ['bible_verse_ref', 'Verse reference', 'input'],
  ['dress_code', 'Dress code', 'textarea'],
]

function SettingsForm({ initial }) {
  const [v, setV] = useState({
    ...initial,
    baptism_time: initial.baptism_time?.slice(0, 5) ?? '',
    reception_time: initial.reception_time?.slice(0, 5) ?? '',
  })
  const [state, setState] = useState({ busy: false, error: '', saved: false })
  const [uploading, setUploading] = useState(false)
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const setItem = (i, k) => (e) =>
    setV((s) => ({ ...s, schedule: s.schedule.map((item, j) => (j === i ? { ...item, [k]: e.target.value } : item)) }))
  const moveItem = (i, d) =>
    setV((s) => {
      const next = [...s.schedule]
      ;[next[i], next[i + d]] = [next[i + d], next[i]]
      return { ...s, schedule: next }
    })

  async function onPortrait(file) {
    const problem = validateImageFile(file)
    if (problem) return setState({ busy: false, error: problem, saved: false })
    setState({ busy: false, error: '', saved: false })
    setUploading(true)
    try {
      const url = await uploadPublicImage('site-assets', file)
      setV((s) => ({ ...s, portrait_url: url }))
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, 'Upload failed.'), saved: false })
    } finally {
      setUploading(false)
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    for (const k of ['baby_name', 'baby_full_name', 'event_title', 'church_name', 'church_address', 'baptism_date']) {
      if (!String(v[k] ?? '').trim()) return setState({ busy: false, error: 'Please fill in all required fields.', saved: false })
    }
    for (const k of ['church_map_url', 'reception_map_url']) {
      if (v[k] && !/^https?:\/\//.test(v[k])) return setState({ busy: false, error: 'Map links must start with https://', saved: false })
    }
    setState({ busy: true, error: '', saved: false })
    const payload = Object.fromEntries(TEXT_FIELDS.map(([k]) => [k, String(v[k] ?? '').trim() || null]))
    try {
      await updateEventSettings({
        ...payload,
        portrait_url: v.portrait_url || null,
        birth_date: v.birth_date || null,
        baptism_date: v.baptism_date,
        baptism_time: v.baptism_time || null,
        reception_time: v.reception_time || null,
        photo_auto_approve: v.photo_auto_approve,
        schedule: v.schedule.filter((i) => i.title?.trim()).map((i) => ({ time: i.time, title: i.title.trim(), description: i.description?.trim() ?? '' })),
      })
      setState({ busy: false, error: '', saved: true })
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, err.message), saved: false })
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-10" noValidate>
      <section className="card space-y-5 p-6">
        <h2 className="text-2xl">Celebrant portrait</h2>
        <ImageDropzone
          label="Portrait"
          optional
          hint="JPG, PNG or WebP. Large photos are resized automatically. Shown on the homepage and invitations."
          value={v.portrait_url}
          uploading={uploading}
          onFile={onPortrait}
          onRemove={() => setV((s) => ({ ...s, portrait_url: '' }))}
        />
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-2xl">Dates</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Baptism date"><input type="date" value={v.baptism_date ?? ''} onChange={set('baptism_date')} /></Field>
          <Field label="Ceremony time"><input type="time" value={v.baptism_time} onChange={set('baptism_time')} /></Field>
          <Field label="Reception time" optional><input type="time" value={v.reception_time} onChange={set('reception_time')} /></Field>
          <Field label="Birth date" optional><input type="date" value={v.birth_date ?? ''} onChange={set('birth_date')} /></Field>
        </div>
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-2xl">Words & places</h2>
        {TEXT_FIELDS.map(([k, label, type]) => (
          <Field key={k} label={label}>
            {type === 'textarea' ? <textarea value={v[k] ?? ''} onChange={set(k)} rows={3} /> : <input value={v[k] ?? ''} onChange={set(k)} />}
          </Field>
        ))}
      </section>

      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">Schedule</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setV((s) => ({ ...s, schedule: [...s.schedule, { time: '', title: '', description: '' }] }))}>
            Add item
          </button>
        </div>
        {v.schedule.map((item, i) => (
          <div key={i} className="grid gap-3 rounded-xl bg-paper p-3 sm:grid-cols-[110px_1fr_1.4fr_auto]">
            <input type="time" aria-label={`Item ${i + 1} time`} className="field-input" value={item.time} onChange={setItem(i, 'time')} />
            <input aria-label={`Item ${i + 1} title`} placeholder="Title" className="field-input" value={item.title} onChange={setItem(i, 'title')} />
            <input aria-label={`Item ${i + 1} description`} placeholder="Description" className="field-input" value={item.description ?? ''} onChange={setItem(i, 'description')} />
            <div className="flex gap-1">
              <button type="button" className="btn btn-ghost btn-sm px-3" disabled={i === 0} onClick={() => moveItem(i, -1)} aria-label="Move up">↑</button>
              <button type="button" className="btn btn-ghost btn-sm px-3" disabled={i === v.schedule.length - 1} onClick={() => moveItem(i, 1)} aria-label="Move down">↓</button>
              <button type="button" className="btn btn-danger btn-sm px-3" onClick={() => setV((s) => ({ ...s, schedule: s.schedule.filter((_, j) => j !== i) }))} aria-label="Remove item">×</button>
            </div>
          </div>
        ))}
      </section>

      <section className="card p-6">
        <h2 className="text-2xl">Photobooth</h2>
        <label className="mt-3 flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={v.photo_auto_approve} onChange={set('photo_auto_approve')} className="size-4 accent-navy" />
          Show new photos in the public gallery immediately (turn off to review each photo first)
        </label>
      </section>

      <div className="sticky bottom-4 flex items-center gap-4 rounded-2xl border border-beige bg-ivory/95 p-4 backdrop-blur">
        <button type="submit" className="btn btn-primary" disabled={state.busy || uploading}>{state.busy ? <Spinner /> : 'Save settings'}</button>
        {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        {state.saved && <p role="status" className="text-sm text-sage-deep">Saved — the site is updated.</p>}
      </div>
    </form>
  )
}

export function SettingsPage() {
  const { data, error, loading, reload } = useAsync(() => getEventSettings({ fresh: true }), [])
  return (
    <>
      <AdminHeader title="Event settings" description="Everything guests see about the day." />
      {loading ? <LoadingState /> : error ? <ErrorState message={friendlyError(error)} onRetry={reload} /> : <SettingsForm initial={data} />}
    </>
  )
}
