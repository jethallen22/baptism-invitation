import { useState } from 'react'
import { Field } from '../../components/ui/Field'
import { Spinner } from '../../components/ui/States'
import { LIMITS } from '../../constants/limits'
import { friendlyError } from '../../helpers/errors'
import { validateGuestRsvp } from '../../helpers/validation'
import { submitGuestRsvp } from '../../services/invitations'

function initialValues(invitation) {
  const r = invitation.rsvp
  return {
    fullName: r?.respondent_name ?? invitation.guest_name ?? '',
    email: invitation.email ?? '',
    contactNumber: invitation.contact_number ?? '',
    attendanceStatus: r?.attendance_status ?? '',
    attendeeCount: r?.attendee_count || 1,
    additionalGuests: r?.additional_guest_names ?? [],
    dietaryRestrictions: r?.dietary_restrictions ?? '',
    message: r?.message ?? '',
  }
}

function Choice({ name, value, checked, onChange, title, children }) {
  return (
    <label
      className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
        checked ? 'border-navy bg-navy/[0.04]' : 'border-beige bg-[#fffdf9] hover:border-dusty'
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="size-4 accent-navy" />
      <span>
        <span className="block font-serif text-xl text-navy">{title}</span>
        <span className="block text-sm text-muted">{children}</span>
      </span>
    </label>
  )
}

export function GuestRsvpForm({ invitation, onSubmitted }) {
  const [values, setValues] = useState(() => initialValues(invitation))
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ busy: false, error: '' })
  const max = invitation.max_attendees
  const attending = values.attendanceStatus === 'attending'

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))
  const setGuest = (i) => (e) =>
    setValues((v) => {
      const next = [...v.additionalGuests]
      next[i] = e.target.value
      return { ...v, additionalGuests: next }
    })

  async function onSubmit(e) {
    e.preventDefault()
    if (status.busy) return // prevents double submission
    const found = validateGuestRsvp(values, { maxAttendees: max })
    setErrors(found)
    if (Object.keys(found).length) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setStatus({ busy: true, error: '' })
    try {
      const result = await submitGuestRsvp(invitation.token, values)
      onSubmitted(result)
    } catch (err) {
      setStatus({ busy: false, error: friendlyError(err) })
      return
    }
    setStatus({ busy: false, error: '' })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-6 p-6 sm:p-8" aria-labelledby="rsvp-title">
      <div>
        <h2 id="rsvp-title" className="text-4xl">Kindly respond</h2>
        <p className="mt-1 text-sm text-muted">
          This invitation is for up to {max} {max === 1 ? 'guest' : 'guests'}.
        </p>
      </div>

      <fieldset>
        <legend className="field-label">Will you be able to attend?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice name="attendance" value="attending" checked={attending} onChange={set('attendanceStatus')} title="Joyfully attending">
            We'll be there
          </Choice>
          <Choice
            name="attendance"
            value="declined"
            checked={values.attendanceStatus === 'declined'}
            onChange={set('attendanceStatus')}
            title="Unable to attend"
          >
            Celebrating in spirit
          </Choice>
        </div>
        {errors.attendanceStatus && (
          <p className="mt-1.5 text-sm text-danger" role="alert">
            {errors.attendanceStatus}
          </p>
        )}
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

      {attending && (
        <div className="page-enter space-y-6 rounded-xl bg-paper/70 p-4 sm:p-5">
          <Field label="Number of attendees (including you)" error={errors.attendeeCount}>
            <select value={values.attendeeCount} onChange={set('attendeeCount')}>
              {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
          {Number(values.attendeeCount) > 1 && (
            <fieldset className="space-y-3">
              <legend className="field-label">Names of additional guests</legend>
              {Array.from({ length: Number(values.attendeeCount) - 1 }, (_, i) => (
                <input
                  key={i}
                  aria-label={`Additional guest ${i + 1}`}
                  aria-invalid={errors.additionalGuests && !values.additionalGuests[i]?.trim() ? 'true' : undefined}
                  className="field-input"
                  value={values.additionalGuests[i] ?? ''}
                  onChange={setGuest(i)}
                  placeholder={`Guest ${i + 2}`}
                  maxLength={LIMITS.nameMax}
                />
              ))}
              {errors.additionalGuests && (
                <p className="text-sm text-danger" role="alert">
                  {errors.additionalGuests}
                </p>
              )}
            </fieldset>
          )}
          <Field label="Dietary restrictions" optional error={errors.dietaryRestrictions}>
            <input value={values.dietaryRestrictions} onChange={set('dietaryRestrictions')} maxLength={LIMITS.dietaryMax} />
          </Field>
        </div>
      )}

      <Field label="A message for the family" optional error={errors.message}>
        <textarea value={values.message} onChange={set('message')} maxLength={LIMITS.messageMax} />
      </Field>

      {status.error && (
        <p role="alert" className="rounded-lg bg-danger/8 px-4 py-3 text-sm text-danger">
          {status.error}
        </p>
      )}

      <button type="submit" className="btn btn-primary w-full" disabled={status.busy}>
        {status.busy ? <Spinner /> : invitation.rsvp ? 'Update my RSVP' : 'Send my RSVP'}
      </button>
    </form>
  )
}
