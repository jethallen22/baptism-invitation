import { useState } from 'react'
import { Field } from '../../components/ui/Field'
import { Spinner } from '../../components/ui/States'
import { LIMITS } from '../../constants/limits'
import { friendlyError } from '../../helpers/errors'
import { validateGodparentRsvp } from '../../helpers/validation'
import { submitGodparentRsvp } from '../../services/invitations'

export function GodparentRsvpForm({ invitation, onSubmitted }) {
  const r = invitation.rsvp
  const [values, setValues] = useState({
    fullName: r?.respondent_name ?? invitation.godparent_name ?? '',
    email: invitation.email ?? '',
    contactNumber: invitation.contact_number ?? '',
    responseStatus: r?.response_status ?? '',
    message: r?.message ?? '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ busy: false, error: '' })
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    if (status.busy) return
    const found = validateGodparentRsvp(values)
    setErrors(found)
    if (Object.keys(found).length) {
      e.currentTarget.querySelector('[aria-invalid="true"], input[type=radio]')?.focus()
      return
    }
    setStatus({ busy: true, error: '' })
    try {
      await submitGodparentRsvp(invitation.token, values)
      setStatus({ busy: false, error: '' })
      onSubmitted()
    } catch (err) {
      setStatus({ busy: false, error: friendlyError(err) })
    }
  }

  const option = (value, title, note) => (
    <label
      className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
        values.responseStatus === value ? 'border-navy bg-navy/[0.04]' : 'border-beige bg-[#fffdf9] hover:border-dusty'
      }`}
    >
      <input
        type="radio"
        name="response"
        value={value}
        checked={values.responseStatus === value}
        onChange={set('responseStatus')}
        className="size-4 accent-navy"
      />
      <span>
        <span className="block font-serif text-xl text-navy">{title}</span>
        <span className="block text-sm text-muted">{note}</span>
      </span>
    </label>
  )

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-6 p-6 sm:p-8" aria-labelledby="gp-form-title">
      <h2 id="gp-form-title" className="text-4xl">Your answer</h2>
      <fieldset>
        <legend className="field-label">Will you accept the role of godparent?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {option('accepted', 'Yes, with joy', 'I accept this role')}
          {option('declined', 'Unable to accept', 'With love, I must decline')}
        </div>
        {errors.responseStatus && <p className="mt-1.5 text-sm text-danger" role="alert">{errors.responseStatus}</p>}
      </fieldset>
      <Field label="Full name" error={errors.fullName}>
        <input value={values.fullName} onChange={set('fullName')} autoComplete="name" maxLength={LIMITS.nameMax} />
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Email address" error={errors.email}>
          <input type="email" value={values.email} onChange={set('email')} autoComplete="email" inputMode="email" maxLength={LIMITS.emailMax} />
        </Field>
        <Field label="Contact number" error={errors.contactNumber}>
          <input type="tel" value={values.contactNumber} onChange={set('contactNumber')} autoComplete="tel" maxLength={LIMITS.phoneMax} />
        </Field>
      </div>
      <Field label="A personal message" optional error={errors.message}>
        <textarea value={values.message} onChange={set('message')} maxLength={LIMITS.messageMax} />
      </Field>
      {status.error && <p role="alert" className="rounded-lg bg-danger/8 px-4 py-3 text-sm text-danger">{status.error}</p>}
      <button type="submit" className="btn btn-primary w-full" disabled={status.busy}>
        {status.busy ? <Spinner /> : r ? 'Update my answer' : 'Send my answer'}
      </button>
    </form>
  )
}
