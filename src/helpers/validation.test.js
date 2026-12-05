import { describe, expect, it } from 'vitest'
import { validateGodparentRsvp, validateGuestRsvp, validateImageFile } from './validation'

const base = { fullName: 'Ana Cruz', email: 'ana@example.com', contactNumber: '+63 917 000 0000' }

describe('validateGuestRsvp', () => {
  it('accepts a complete attending RSVP', () => {
    const errors = validateGuestRsvp(
      { ...base, attendanceStatus: 'attending', attendeeCount: 2, additionalGuests: ['Ben Cruz'] },
      { maxAttendees: 3 },
    )
    expect(errors).toEqual({})
  })

  it('requires contact details and an attendance choice', () => {
    const errors = validateGuestRsvp({ fullName: ' ', email: 'nope', contactNumber: 'abc' }, { maxAttendees: 2 })
    expect(Object.keys(errors).sort()).toEqual(['attendanceStatus', 'contactNumber', 'email', 'fullName'])
  })

  it('enforces the attendee limit and guest names', () => {
    expect(validateGuestRsvp({ ...base, attendanceStatus: 'attending', attendeeCount: 4 }, { maxAttendees: 3 }))
      .toHaveProperty('attendeeCount')
    expect(
      validateGuestRsvp({ ...base, attendanceStatus: 'attending', attendeeCount: 3, additionalGuests: ['Ben', ''] }, { maxAttendees: 3 }),
    ).toHaveProperty('additionalGuests')
  })

  it('ignores attendee fields when declining', () => {
    expect(validateGuestRsvp({ ...base, attendanceStatus: 'declined', attendeeCount: 99 }, { maxAttendees: 2 })).toEqual({})
  })
})

describe('validateGodparentRsvp', () => {
  it('requires a response', () => {
    expect(validateGodparentRsvp(base)).toHaveProperty('responseStatus')
    expect(validateGodparentRsvp({ ...base, responseStatus: 'accepted' })).toEqual({})
  })
})

describe('validateImageFile', () => {
  const MB = 1024 * 1024
  it('lets large JPEG/WebP photos through so they can be resized', () => {
    expect(validateImageFile({ type: 'image/jpeg', size: 8 * MB })).toBeNull()
    expect(validateImageFile({ type: 'image/webp', size: 8 * MB })).toBeNull()
  })
  it('keeps the 5 MB cap for PNGs, which are uploaded unchanged', () => {
    expect(validateImageFile({ type: 'image/png', size: 8 * MB })).toMatch(/under 5 MB/)
  })
  it('rejects photos over the pre-resize cap', () => {
    expect(validateImageFile({ type: 'image/jpeg', size: 30 * MB })).toMatch(/under 25 MB/)
  })
  it('rejects other file types', () => {
    expect(validateImageFile({ type: 'image/gif', size: MB })).toMatch(/JPG, PNG or WebP/)
  })
})
