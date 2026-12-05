import { useMemo, useState } from 'react'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { CopyButton } from '../../components/ui/CopyButton'
import { Dialog } from '../../components/ui/Dialog'
import { Field } from '../../components/ui/Field'
import { EmptyState, ErrorState, LoadingState, Spinner } from '../../components/ui/States'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { GODPARENT_STATUS } from '../../constants/statuses'
import { friendlyError } from '../../helpers/errors'
import { formatCode, formatDateTime } from '../../helpers/format'
import { inviteUrl, shareText } from '../../helpers/inviteLinks'
import { validateImageFile } from '../../helpers/validation'
import { useAsync } from '../../hooks/useAsync'
import { useEventSettings } from '../../hooks/useEventSettings'
import {
  createGodparentInvitation,
  deleteGodparentInvitation,
  listGodparents,
  updateGodparentInvitation,
  updateGodparentRsvp,
  uploadPublicImage,
} from '../../services/admin'

function GodparentForm({ godparent, onSaved, onCancel }) {
  const [values, setValues] = useState({
    godparent_name: godparent?.godparent_name ?? '',
    email: godparent?.email ?? '',
    contact_number: godparent?.contact_number ?? '',
    personal_message: godparent?.personal_message ?? '',
    portrait_url: godparent?.portrait_url ?? '',
    show_on_site: godparent?.show_on_site ?? true,
    invitation_status: godparent?.invitation_status ?? 'pending',
  })
  const [state, setState] = useState({ busy: false, error: '' })
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function onPortrait(e) {
    const file = e.target.files?.[0]
    const problem = validateImageFile(file)
    if (problem) return setState({ busy: false, error: problem })
    setState({ busy: true, error: '' })
    try {
      const url = await uploadPublicImage('site-assets', file)
      setValues((v) => ({ ...v, portrait_url: url }))
      setState({ busy: false, error: '' })
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, 'Upload failed.') })
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!values.godparent_name.trim()) return setState({ busy: false, error: 'Name is required.' })
    setState({ busy: true, error: '' })
    const record = {
      godparent_name: values.godparent_name.trim(),
      email: values.email.trim() || null,
      contact_number: values.contact_number.trim() || null,
      personal_message: values.personal_message.trim() || null,
      portrait_url: values.portrait_url || null,
      show_on_site: values.show_on_site,
    }
    try {
      if (!godparent) await createGodparentInvitation(record)
      else {
        const status = godparent.rsvp ? values.invitation_status : godparent.invitation_status
        await updateGodparentInvitation(godparent.id, { ...record, invitation_status: status })
        if (godparent.rsvp && status !== 'pending') await updateGodparentRsvp(godparent.rsvp.id, { response_status: status })
      }
      onSaved()
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, err.message) })
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Godparent name">
        <input value={values.godparent_name} onChange={set('godparent_name')} maxLength={120} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" optional><input type="email" value={values.email} onChange={set('email')} /></Field>
        <Field label="Contact number" optional><input type="tel" value={values.contact_number} onChange={set('contact_number')} /></Field>
      </div>
      <Field label="Personal message" optional hint="Shown on their invitation as a handwritten-style letter.">
        <textarea value={values.personal_message} onChange={set('personal_message')} maxLength={2000} rows={5} />
      </Field>
      <div>
        <p className="field-label">Portrait <span className="font-normal text-muted">(optional, shown on the homepage)</span></p>
        <div className="flex items-center gap-4">
          {values.portrait_url && <img src={values.portrait_url} alt="" className="size-16 rounded-full object-cover" />}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPortrait} className="text-sm" aria-label="Upload portrait" />
        </div>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" checked={values.show_on_site} onChange={set('show_on_site')} className="size-4 accent-navy" />
        Show on the homepage “Meet our godparents” section
      </label>
      {godparent?.rsvp && (
        <Field label="Response">
          <select value={values.invitation_status} onChange={set('invitation_status')}>
            <option value="accepted">Accepted</option>
            <option value="declined">Unable to accept</option>
          </select>
        </Field>
      )}
      {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={state.busy}>
          {state.busy ? <Spinner /> : godparent ? 'Save changes' : 'Create invitation'}
        </button>
      </div>
    </form>
  )
}

export function GodparentsPage() {
  const { event } = useEventSettings()
  const { data, error, loading, reload } = useAsync(() => listGodparents(), [])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (data ?? []).filter(
      (g) =>
        (filter === 'all' || g.invitation_status === filter) &&
        (!q || [g.godparent_name, g.email, g.invitation_code].filter(Boolean).some((v) => v.toLowerCase().includes(q))),
    )
  }, [data, query, filter])

  async function remove(g) {
    if (!window.confirm(`Delete the invitation for ${g.godparent_name}? This cannot be undone.`)) return
    try {
      await deleteGodparentInvitation(g.id)
      reload()
    } catch (err) {
      window.alert(friendlyError(err))
    }
  }

  const accepted = (data ?? []).filter((g) => g.invitation_status === 'accepted').length

  return (
    <>
      <AdminHeader
        title="Godparents"
        description={`${accepted} accepted of ${data?.length ?? 0} invited`}
        actions={<button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>New invitation</button>}
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <input type="search" className="field-input sm:max-w-xs" placeholder="Search…" aria-label="Search godparents" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="field-input sm:max-w-[200px]" aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="declined">Declined</option>
        </select>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={friendlyError(error)} onRetry={reload} />
      ) : rows.length === 0 ? (
        <EmptyState title="No godparent invitations" message="Create one to get a personal invitation link." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {rows.map((g) => (
            <li key={g.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {g.portrait_url ? (
                    <img src={g.portrait_url} alt="" className="size-12 rounded-full object-cover" />
                  ) : (
                    <span className="grid size-12 place-items-center rounded-full bg-champagne font-serif text-xl text-navy">{g.godparent_name[0]}</span>
                  )}
                  <div>
                    <p className="font-serif text-2xl text-navy">{g.godparent_name}</p>
                    <p className="font-mono text-xs text-muted">{formatCode(g.invitation_code)}{g.show_on_site ? '' : ' · hidden on site'}</p>
                  </div>
                </div>
                <StatusBadge status={g.invitation_status} map={GODPARENT_STATUS} />
              </div>
              {g.rsvp && (
                <div className="mt-4 rounded-lg bg-paper p-3 text-sm">
                  <p><span className="text-muted">Answered</span> {formatDateTime(g.rsvp.updated_at)} · <span className="font-mono">{g.rsvp.reference_number}</span></p>
                  {g.rsvp.message && <p className="mt-1 whitespace-pre-line italic">“{g.rsvp.message}”</p>}
                  <p className="mt-1 text-xs text-muted">{[g.email, g.contact_number].filter(Boolean).join(' · ')}</p>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <CopyButton text={inviteUrl('godparent', g.token)} label="Copy link" />
                <CopyButton text={shareText('godparent', g, event?.baby_name)} label="Copy message" />
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(g)}>Edit</button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(g)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'New godparent invitation' : 'Edit godparent'}>
        {editing && (
          <GodparentForm
            godparent={editing === 'new' ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null)
              reload()
            }}
          />
        )}
      </Dialog>
    </>
  )
}
