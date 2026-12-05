import { useMemo, useState } from 'react'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { CopyButton } from '../../components/ui/CopyButton'
import { Dialog } from '../../components/ui/Dialog'
import { Field } from '../../components/ui/Field'
import { EmptyState, ErrorState, LoadingState, Spinner } from '../../components/ui/States'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { GUEST_STATUS } from '../../constants/statuses'
import { friendlyError } from '../../helpers/errors'
import { formatCode, formatDateTime } from '../../helpers/format'
import { inviteUrl, shareText } from '../../helpers/inviteLinks'
import { useAsync } from '../../hooks/useAsync'
import { useEventSettings } from '../../hooks/useEventSettings'
import {
  createGuestInvitation,
  deleteGuestInvitation,
  listGuests,
  updateGuestInvitation,
  updateGuestRsvp,
} from '../../services/admin'
import { toCsv } from '../../utils/csv'
import { downloadBlob } from '../../utils/download'

const CSV_COLUMNS = [
  { label: 'Guest', value: (g) => g.guest_name },
  { label: 'Status', value: (g) => g.invitation_status },
  { label: 'Respondent', value: (g) => g.rsvp?.respondent_name },
  { label: 'Attendees', value: (g) => g.rsvp?.attendee_count ?? 0 },
  { label: 'Max attendees', value: (g) => g.max_attendees },
  { label: 'Additional guests', value: (g) => g.rsvp?.additional_guest_names },
  { label: 'Email', value: (g) => g.email },
  { label: 'Contact number', value: (g) => g.contact_number },
  { label: 'Dietary restrictions', value: (g) => g.rsvp?.dietary_restrictions },
  { label: 'Message', value: (g) => g.rsvp?.message },
  { label: 'Reference', value: (g) => g.rsvp?.reference_number },
  { label: 'Code', value: (g) => formatCode(g.invitation_code) },
  { label: 'Link', value: (g) => inviteUrl('invite', g.token) },
  { label: 'Responded at', value: (g) => g.rsvp?.updated_at },
]

function GuestForm({ guest, onSaved, onCancel }) {
  const [values, setValues] = useState({
    guest_name: guest?.guest_name ?? '',
    email: guest?.email ?? '',
    contact_number: guest?.contact_number ?? '',
    max_attendees: guest?.max_attendees ?? 2,
    invitation_status: guest?.invitation_status ?? 'pending',
    notes: guest?.notes ?? '',
    attendee_count: guest?.rsvp?.attendee_count ?? 0,
    additional_guest_names: guest?.rsvp?.additional_guest_names?.join('\n') ?? '',
    dietary_restrictions: guest?.rsvp?.dietary_restrictions ?? '',
  })
  const [state, setState] = useState({ busy: false, error: '' })
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    if (!values.guest_name.trim()) return setState({ busy: false, error: 'Guest name is required.' })
    setState({ busy: true, error: '' })
    const invitation = {
      guest_name: values.guest_name.trim(),
      email: values.email.trim() || null,
      contact_number: values.contact_number.trim() || null,
      max_attendees: Number(values.max_attendees),
      notes: values.notes.trim() || null,
    }
    try {
      if (!guest) {
        await createGuestInvitation(invitation)
      } else {
        const rsvp = guest.rsvp
        const status = rsvp ? values.invitation_status : guest.invitation_status
        await updateGuestInvitation(guest.id, { ...invitation, invitation_status: status })
        if (rsvp && ['attending', 'declined'].includes(status)) {
          const attending = status === 'attending'
          await updateGuestRsvp(rsvp.id, {
            attendance_status: status,
            attendee_count: attending ? Math.max(1, Number(values.attendee_count)) : 0,
            additional_guest_names: attending
              ? values.additional_guest_names.split('\n').map((s) => s.trim()).filter(Boolean)
              : [],
            dietary_restrictions: values.dietary_restrictions.trim() || null,
          })
        }
      }
      onSaved()
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, err.message) })
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Guest or family name">
        <input value={values.guest_name} onChange={set('guest_name')} maxLength={120} required />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" optional>
          <input type="email" value={values.email} onChange={set('email')} />
        </Field>
        <Field label="Contact number" optional>
          <input type="tel" value={values.contact_number} onChange={set('contact_number')} />
        </Field>
      </div>
      <Field label="Maximum attendees" hint="How many people this invitation covers.">
        <input type="number" min={1} max={20} value={values.max_attendees} onChange={set('max_attendees')} />
      </Field>
      {guest?.rsvp && (
        <fieldset className="space-y-5 rounded-xl bg-paper p-4">
          <legend className="px-1 text-sm font-semibold">RSVP record · {guest.rsvp.reference_number}</legend>
          <Field label="Attendance">
            <select value={values.invitation_status} onChange={set('invitation_status')}>
              <option value="attending">Attending</option>
              <option value="declined">Unable to attend</option>
            </select>
          </Field>
          {values.invitation_status === 'attending' && (
            <>
              <Field label="Attendee count">
                <input type="number" min={1} max={20} value={values.attendee_count} onChange={set('attendee_count')} />
              </Field>
              <Field label="Additional guests" hint="One name per line.">
                <textarea value={values.additional_guest_names} onChange={set('additional_guest_names')} />
              </Field>
              <Field label="Dietary restrictions" optional>
                <input value={values.dietary_restrictions} onChange={set('dietary_restrictions')} />
              </Field>
            </>
          )}
        </fieldset>
      )}
      <Field label="Private notes" optional>
        <textarea value={values.notes} onChange={set('notes')} maxLength={1000} />
      </Field>
      {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={state.busy}>
          {state.busy ? <Spinner /> : guest ? 'Save changes' : 'Create invitation'}
        </button>
      </div>
    </form>
  )
}

export function GuestsPage() {
  const { event } = useEventSettings()
  const { data, error, loading, reload } = useAsync(() => listGuests(), [])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null) // null | 'new' | guest
  const [viewing, setViewing] = useState(null)

  const guests = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (data ?? []).filter(
      (g) =>
        (filter === 'all' || g.invitation_status === filter) &&
        (!q ||
          [g.guest_name, g.email, g.contact_number, g.rsvp?.respondent_name, g.invitation_code, g.rsvp?.reference_number]
            .filter(Boolean)
            .some((v) => v.toLowerCase().includes(q))),
    )
  }, [data, query, filter])

  const totals = useMemo(() => {
    const all = data ?? []
    return {
      attendees: all.reduce((s, g) => s + (g.invitation_status === 'attending' ? g.rsvp?.attendee_count ?? 0 : 0), 0),
      invited: all.reduce((s, g) => s + g.max_attendees, 0),
    }
  }, [data])

  function exportCsv() {
    const csv = toCsv(guests, CSV_COLUMNS)
    downloadBlob(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }), `guest-list-${new Date().toISOString().slice(0, 10)}.csv`)
  }

  async function remove(guest) {
    if (!window.confirm(`Delete the invitation for ${guest.guest_name}? Their RSVP will also be deleted. This cannot be undone.`)) return
    try {
      await deleteGuestInvitation(guest.id)
      reload()
    } catch (err) {
      window.alert(friendlyError(err))
    }
  }

  return (
    <>
      <AdminHeader
        title="Guests"
        description={`${totals.attendees} attending of ${totals.invited} invited seats`}
        actions={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={exportCsv} disabled={!guests.length}>
              Export CSV
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>
              New invitation
            </button>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          className="field-input sm:max-w-xs"
          placeholder="Search name, email, code…"
          aria-label="Search guests"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="field-input sm:max-w-[200px]" aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="attending">Attending</option>
          <option value="declined">Declined</option>
        </select>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={friendlyError(error)} onRetry={reload} />
      ) : guests.length === 0 ? (
        <EmptyState title={data.length ? 'No guests match' : 'No invitations yet'} message={data.length ? 'Try a different search.' : 'Create the first invitation to get a shareable link.'} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-beige text-xs uppercase tracking-[0.14em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Guest</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Attendees</th>
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-4 py-3 font-semibold">Responded</th>
                <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/60">
              {guests.map((g) => (
                <tr key={g.id} className="align-top">
                  <td className="px-4 py-3">
                    <button type="button" className="text-left font-semibold text-navy underline-offset-4 hover:underline" onClick={() => setViewing(g)}>
                      {g.guest_name}
                    </button>
                    {g.email && <div className="text-xs text-muted">{g.email}</div>}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={g.invitation_status} map={GUEST_STATUS} /></td>
                  <td className="px-4 py-3">{g.rsvp ? `${g.rsvp.attendee_count} / ${g.max_attendees}` : `— / ${g.max_attendees}`}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatCode(g.invitation_code)}</td>
                  <td className="px-4 py-3 text-xs text-muted">{g.rsvp ? formatDateTime(g.rsvp.updated_at) : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <CopyButton text={inviteUrl('invite', g.token)} label="Copy link" />
                      <CopyButton text={shareText('invite', g, event?.baby_name)} label="Copy message" />
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(g)}>Edit</button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(g)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'New guest invitation' : 'Edit guest'}>
        {editing && (
          <GuestForm
            guest={editing === 'new' ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null)
              reload()
            }}
          />
        )}
      </Dialog>

      <Dialog open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.guest_name ?? ''}>
        {viewing && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="text-muted">Status</dt><dd><StatusBadge status={viewing.invitation_status} map={GUEST_STATUS} /></dd>
            <dt className="text-muted">Link</dt><dd className="break-all">{inviteUrl('invite', viewing.token)}</dd>
            <dt className="text-muted">Code</dt><dd className="font-mono">{formatCode(viewing.invitation_code)}</dd>
            <dt className="text-muted">Email</dt><dd>{viewing.email || '—'}</dd>
            <dt className="text-muted">Phone</dt><dd>{viewing.contact_number || '—'}</dd>
            {viewing.rsvp && (
              <>
                <dt className="text-muted">Respondent</dt><dd>{viewing.rsvp.respondent_name}</dd>
                <dt className="text-muted">Attendees</dt><dd>{viewing.rsvp.attendee_count}</dd>
                <dt className="text-muted">Guests</dt><dd>{viewing.rsvp.additional_guest_names.join(', ') || '—'}</dd>
                <dt className="text-muted">Dietary</dt><dd>{viewing.rsvp.dietary_restrictions || '—'}</dd>
                <dt className="text-muted">Message</dt><dd className="whitespace-pre-line">{viewing.rsvp.message || '—'}</dd>
                <dt className="text-muted">Reference</dt><dd className="font-mono">{viewing.rsvp.reference_number}</dd>
              </>
            )}
            <dt className="text-muted">Notes</dt><dd className="whitespace-pre-line">{viewing.notes || '—'}</dd>
          </dl>
        )}
      </Dialog>
    </>
  )
}
