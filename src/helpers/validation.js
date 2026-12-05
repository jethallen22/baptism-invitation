import { LIMITS } from '../constants/limits'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const PHONE_RE = /^\+?[0-9()\-\s.]{7,32}$/

function contactErrors(values) {
  const errors = {}
  const name = values.fullName?.trim() ?? ''
  if (!name) errors.fullName = 'Please enter your full name.'
  else if (name.length > LIMITS.nameMax) errors.fullName = 'Name is too long.'

  const email = values.email?.trim() ?? ''
  if (!email) errors.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(email) || email.length > LIMITS.emailMax) errors.email = 'Please enter a valid email address.'

  const phone = values.contactNumber?.trim() ?? ''
  if (!phone) errors.contactNumber = 'Please enter your contact number.'
  else if (!PHONE_RE.test(phone)) errors.contactNumber = 'Please enter a valid contact number.'

  if ((values.message?.length ?? 0) > LIMITS.messageMax) errors.message = 'Message is too long.'
  return errors
}

// Mirrors public.submit_guest_rsvp validation; the database re-validates everything.
export function validateGuestRsvp(values, { maxAttendees }) {
  const errors = contactErrors(values)
  if (!['attending', 'declined'].includes(values.attendanceStatus)) {
    errors.attendanceStatus = 'Please let us know if you can attend.'
  }
  if (values.attendanceStatus === 'attending') {
    const count = Number(values.attendeeCount)
    if (!Number.isInteger(count) || count < 1 || count > maxAttendees) {
      errors.attendeeCount = `Choose between 1 and ${maxAttendees}.`
    } else {
      const names = (values.additionalGuests ?? []).slice(0, count - 1)
      const missing = names.length < count - 1 || names.some((n) => !n?.trim())
      if (missing) errors.additionalGuests = 'Please enter the name of each additional guest.'
    }
  }
  return errors
}

export function validateGodparentRsvp(values) {
  const errors = contactErrors(values)
  if (!['accepted', 'declined'].includes(values.responseStatus)) {
    errors.responseStatus = 'Please choose a response.'
  }
  return errors
}

export function validateImageFile(file, maxBytes = LIMITS.imageMaxBytes) {
  if (!file) return 'Please choose an image.'
  if (!LIMITS.imageTypes.includes(file.type)) return 'Use a JPG, PNG or WebP image.'
  // JPEG/WebP get resized before upload, so they may start larger.
  const cap = ['image/jpeg', 'image/webp'].includes(file.type) ? Math.max(maxBytes, LIMITS.imageSourceMaxBytes) : maxBytes
  if (file.size > cap) return `Image must be under ${Math.round(cap / 1024 / 1024)} MB.`
  return null
}
