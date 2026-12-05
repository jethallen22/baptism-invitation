import { useState } from 'react'
import { Field } from '../../components/ui/Field'
import { Spinner } from '../../components/ui/States'
import { LIMITS } from '../../constants/limits'
import { friendlyError } from '../../helpers/errors'
import { submitGiftContribution } from '../../services/gifts'

const MONETARY = 'monetary'

export function GiftConfirmationForm({ gifts, selectedId, onSelect, onDone }) {
  const [guestName, setGuestName] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ busy: false, error: '', done: false })

  async function onSubmit(e) {
    e.preventDefault()
    if (status.busy) return
    const found = {}
    if (!guestName.trim()) found.guestName = 'Please enter your name.'
    if (!selectedId) found.gift = 'Please choose the gift you sent.'
    setErrors(found)
    if (Object.keys(found).length) return
    setStatus({ busy: true, error: '', done: false })
    try {
      await submitGiftContribution({ guestName, giftItemId: selectedId === MONETARY ? null : selectedId, message })
      setStatus({ busy: false, error: '', done: true })
      onDone()
    } catch (err) {
      setStatus({ busy: false, error: friendlyError(err), done: false })
    }
  }

  if (status.done)
    return (
      <div role="status" className="page-enter card p-8 text-center">
        <h3 className="text-3xl">Thank you, {guestName.split(' ')[0]}</h3>
        <p className="mt-2 text-muted">Your kindness means so much to our family.</p>
        <button
          type="button"
          className="btn btn-ghost mt-6"
          onClick={() => {
            setGuestName('')
            setMessage('')
            onSelect('')
            setStatus({ busy: false, error: '', done: false })
          }}
        >
          Let us know about another gift
        </button>
      </div>
    )

  return (
    <form id="gift-form" onSubmit={onSubmit} noValidate className="card space-y-5 p-6 sm:p-8">
      <Field label="Your name" error={errors.guestName}>
        <input value={guestName} onChange={(e) => setGuestName(e.target.value)} autoComplete="name" maxLength={LIMITS.nameMax} />
      </Field>
      <Field label="Gift" error={errors.gift}>
        <select value={selectedId} onChange={(e) => onSelect(e.target.value)}>
          <option value="">Choose a gift…</option>
          <option value={MONETARY}>A monetary gift</option>
          {gifts.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
              {g.gift_status !== 'available' ? ' (already reserved)' : ''}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Gift message" optional>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={LIMITS.messageMax} />
      </Field>
      {status.error && <p role="alert" className="rounded-lg bg-danger/8 px-4 py-3 text-sm text-danger">{status.error}</p>}
      <button type="submit" className="btn btn-primary w-full" disabled={status.busy}>
        {status.busy ? <Spinner /> : 'Send confirmation'}
      </button>
      <p className="text-center text-xs text-muted">Only the family can see who sent each gift.</p>
    </form>
  )
}
