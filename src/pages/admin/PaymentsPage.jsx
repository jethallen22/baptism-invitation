import { useState } from 'react'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { Field } from '../../components/ui/Field'
import { EmptyState, ErrorState, LoadingState, Spinner } from '../../components/ui/States'
import { friendlyError } from '../../helpers/errors'
import { validateImageFile } from '../../helpers/validation'
import { useAsync } from '../../hooks/useAsync'
import { deletePaymentOption, listAllPaymentOptions, savePaymentOption, uploadPublicImage } from '../../services/admin'

const PLACEHOLDER = '/images/qr-placeholder.svg'

function PaymentEditor({ option, onSaved, onDeleted }) {
  const [v, setV] = useState({
    payment_method: option?.payment_method ?? '',
    account_name: option?.account_name ?? '',
    instructions: option?.instructions ?? '',
    qr_image_url: option?.qr_image_url ?? PLACEHOLDER,
    is_active: option?.is_active ?? true,
    sort_order: option?.sort_order ?? 0,
  })
  const [state, setState] = useState({ busy: false, error: '', saved: false })
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function onQr(e) {
    const file = e.target.files?.[0]
    const problem = validateImageFile(file)
    if (problem) return setState({ busy: false, error: problem, saved: false })
    setState({ busy: true, error: '', saved: false })
    try {
      const url = await uploadPublicImage('site-assets', file)
      setV((s) => ({ ...s, qr_image_url: url }))
      setState({ busy: false, error: '', saved: false })
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, 'Upload failed.'), saved: false })
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!v.payment_method.trim()) return setState({ busy: false, error: 'Payment method is required.', saved: false })
    setState({ busy: true, error: '', saved: false })
    try {
      await savePaymentOption(option?.id, {
        payment_method: v.payment_method.trim(),
        account_name: v.account_name.trim() || null,
        instructions: v.instructions.trim() || null,
        qr_image_url: v.qr_image_url || null,
        is_active: v.is_active,
        sort_order: Number(v.sort_order) || 0,
      })
      setState({ busy: false, error: '', saved: true })
      onSaved()
    } catch (err) {
      setState({ busy: false, error: friendlyError(err, err.message), saved: false })
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${option.payment_method}? This cannot be undone.`)) return
    try {
      await deletePaymentOption(option.id)
      onDeleted()
    } catch (err) {
      setState({ busy: false, error: friendlyError(err), saved: false })
    }
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-6 p-5 sm:grid-cols-[180px_1fr]" noValidate>
      <div>
        <img src={v.qr_image_url || PLACEHOLDER} alt={`${v.payment_method || 'Payment'} QR`} className="aspect-square w-full rounded-xl border border-beige object-contain" />
        <label className="btn btn-ghost btn-sm mt-3 w-full cursor-pointer">
          Upload QR
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onQr} className="sr-only" />
        </label>
        {v.qr_image_url !== PLACEHOLDER && (
          <button type="button" className="mt-2 w-full py-2 text-xs text-muted underline" onClick={() => setV((s) => ({ ...s, qr_image_url: PLACEHOLDER }))}>
            Use placeholder
          </button>
        )}
      </div>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Method"><input value={v.payment_method} onChange={set('payment_method')} placeholder="GCash" /></Field>
          <Field label="Account name" optional><input value={v.account_name} onChange={set('account_name')} /></Field>
        </div>
        <Field label="Instructions" optional><textarea value={v.instructions} onChange={set('instructions')} rows={3} maxLength={1000} /></Field>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={v.is_active} onChange={set('is_active')} className="size-4 accent-navy" />
            Shown on gifts page
          </label>
          <label className="flex items-center gap-2 text-sm">
            Order
            <input type="number" value={v.sort_order} onChange={set('sort_order')} className="field-input w-20" />
          </label>
        </div>
        {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        {state.saved && <p role="status" className="text-sm text-sage-deep">Saved.</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary btn-sm" disabled={state.busy}>{state.busy ? <Spinner /> : option ? 'Save' : 'Add option'}</button>
          {option && <button type="button" className="btn btn-danger btn-sm" onClick={remove}>Delete</button>}
        </div>
      </div>
    </form>
  )
}

export function PaymentsPage() {
  const { data, error, loading, reload } = useAsync(() => listAllPaymentOptions(), [])
  const [adding, setAdding] = useState(false)
  return (
    <>
      <AdminHeader
        title="Payments"
        description="QR codes and instructions shown in the monetary gifts section. Never enter card numbers or passwords here."
        actions={!adding && <button type="button" className="btn btn-primary btn-sm" onClick={() => setAdding(true)}>Add option</button>}
      />
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={friendlyError(error)} onRetry={reload} />
      ) : (
        <div className="space-y-5">
          {adding && <PaymentEditor onSaved={() => { setAdding(false); reload() }} onDeleted={() => setAdding(false)} />}
          {data.length === 0 && !adding && <EmptyState title="No payment options" message="Add GCash or bank transfer details." />}
          {data.map((o) => <PaymentEditor key={o.id} option={o} onSaved={reload} onDeleted={reload} />)}
        </div>
      )}
    </>
  )
}
