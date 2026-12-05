import { useState } from 'react'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { Dialog } from '../../components/ui/Dialog'
import { Field } from '../../components/ui/Field'
import { Photo } from '../../components/ui/Photo'
import { EmptyState, ErrorState, LoadingState, Spinner } from '../../components/ui/States'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { GIFT_CATEGORIES, GIFT_STATUS } from '../../constants/statuses'
import { friendlyError } from '../../helpers/errors'
import { formatDateTime, formatPrice } from '../../helpers/format'
import { validateImageFile } from '../../helpers/validation'
import { useAsync } from '../../hooks/useAsync'
import { deleteGift, listContributions, saveGift, updateContribution, uploadPublicImage } from '../../services/admin'
import { listGifts } from '../../services/gifts'

function GiftForm({ gift, onSaved, onCancel }) {
  const [v, setV] = useState({
    name: gift?.name ?? '',
    description: gift?.description ?? '',
    category: gift?.category ?? GIFT_CATEGORIES[0],
    price: gift?.price ?? '',
    product_url: gift?.product_url ?? '',
    image_url: gift?.image_url ?? '',
    gift_status: gift?.gift_status ?? 'available',
    sort_order: gift?.sort_order ?? 0,
  })
  const [state, setState] = useState({ busy: false, error: '' })
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }))

  async function onImage(e) {
    const file = e.target.files?.[0]
    const problem = validateImageFile(file)
    if (problem) return setState({ busy: false, error: problem })
    setState({ busy: true, error: '' })
    try {
      const url = await uploadPublicImage('gift-images', file)
      setV((s) => ({ ...s, image_url: url }))
      setState({ busy: false, error: '' })
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, 'Upload failed.') })
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!v.name.trim()) return setState({ busy: false, error: 'Name is required.' })
    if (v.product_url && !/^https?:\/\//.test(v.product_url)) return setState({ busy: false, error: 'Product link must start with https://' })
    setState({ busy: true, error: '' })
    try {
      await saveGift(gift?.id, {
        name: v.name.trim(),
        description: v.description.trim() || null,
        category: v.category,
        price: v.price === '' ? null : Number(v.price),
        product_url: v.product_url.trim() || null,
        image_url: v.image_url || null,
        gift_status: v.gift_status,
        sort_order: Number(v.sort_order) || 0,
      })
      onSaved()
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, err.message) })
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Gift name"><input value={v.name} onChange={set('name')} maxLength={120} /></Field>
      <Field label="Short description" optional><textarea value={v.description} onChange={set('description')} maxLength={600} rows={3} /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Category">
          <select value={v.category} onChange={set('category')}>{GIFT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <Field label="Status">
          <select value={v.gift_status} onChange={set('gift_status')}>
            {Object.entries(GIFT_STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </Field>
        <Field label="Price (PHP)" optional><input type="number" min={0} step="1" value={v.price} onChange={set('price')} /></Field>
        <Field label="Sort order"><input type="number" value={v.sort_order} onChange={set('sort_order')} /></Field>
      </div>
      <Field label="Product link" optional><input type="url" value={v.product_url} onChange={set('product_url')} placeholder="https://" /></Field>
      <div>
        <p className="field-label">Image <span className="font-normal text-muted">(JPG, PNG or WebP, under 5 MB)</span></p>
        <div className="flex items-center gap-4">
          {v.image_url && <img src={v.image_url} alt="" className="size-16 rounded-lg object-cover" />}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onImage} className="text-sm" aria-label="Upload gift image" />
        </div>
      </div>
      {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={state.busy}>{state.busy ? <Spinner /> : 'Save gift'}</button>
      </div>
    </form>
  )
}

export function GiftsAdminPage() {
  const gifts = useAsync(() => listGifts(), [])
  const contributions = useAsync(() => listContributions(), [])
  const [editing, setEditing] = useState(null)

  async function remove(gift) {
    if (!window.confirm(`Delete “${gift.name}” from the wishlist? This cannot be undone.`)) return
    try {
      await deleteGift(gift.id)
      gifts.reload()
    } catch (err) {
      window.alert(friendlyError(err))
    }
  }

  async function markReceived(c) {
    try {
      await updateContribution(c.id, { contribution_status: c.contribution_status === 'received' ? 'pledged' : 'received' })
      contributions.reload()
    } catch (err) {
      window.alert(friendlyError(err))
    }
  }

  return (
    <>
      <AdminHeader
        title="Gifts"
        description="Wishlist items and gift confirmations from guests."
        actions={<button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>Add gift</button>}
      />
      {gifts.loading ? (
        <LoadingState />
      ) : gifts.error ? (
        <ErrorState message={friendlyError(gifts.error)} onRetry={gifts.reload} />
      ) : gifts.data.length === 0 ? (
        <EmptyState title="The wishlist is empty" message="Add the first gift." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {gifts.data.map((g) => (
            <li key={g.id} className="card flex gap-4 p-4">
              <Photo src={g.image_url} alt="" className="size-20 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate font-serif text-xl text-navy">{g.name}</p>
                  <StatusBadge status={g.gift_status} map={GIFT_STATUS} />
                </div>
                <p className="text-xs text-muted">{g.category}{g.price != null ? ` · ${formatPrice(g.price)}` : ''}</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(g)}>Edit</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(g)}>Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mb-4 mt-12 text-3xl">Gift confirmations</h2>
      {contributions.loading ? (
        <LoadingState />
      ) : contributions.error ? (
        <ErrorState message={friendlyError(contributions.error)} onRetry={contributions.reload} />
      ) : contributions.data.length === 0 ? (
        <p className="text-sm text-muted">No confirmations yet.</p>
      ) : (
        <ul className="card divide-y divide-beige/60">
          {contributions.data.map((c) => (
            <li key={c.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-navy">{c.guest_name} <span className="font-normal text-muted">· {c.gift_items?.name ?? 'Monetary gift'}</span></p>
                {c.message && <p className="text-sm italic">“{c.message}”</p>}
                <p className="text-xs text-muted">{formatDateTime(c.created_at)}</p>
              </div>
              <label className="flex min-h-10 items-center gap-2 text-sm">
                <input type="checkbox" checked={c.contribution_status === 'received'} onChange={() => markReceived(c)} className="size-4 accent-navy" />
                Received
              </label>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add gift' : 'Edit gift'}>
        {editing && (
          <GiftForm
            gift={editing === 'new' ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null)
              gifts.reload()
            }}
          />
        )}
      </Dialog>
    </>
  )
}
