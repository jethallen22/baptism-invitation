// Date-only strings ('2027-02-20') are parsed as local dates so they never shift a day across time zones.
export function parseDateOnly(value) {
  if (!value) return null
  const [y, m, d] = String(value).split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function formatEventDate(value, options = {}) {
  const date = parseDateOnly(value)
  if (!date) return ''
  return date.toLocaleDateString('en-US', {
    weekday: options.weekday === false ? undefined : 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

// '13:30' or '13:30:00' → '1:30 PM'
export function formatTime(value) {
  if (!value) return ''
  const [h, m] = String(value).split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return ''
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

// '2027-02-20' → { day: '20', month: 'February', year: '2027', roman: 'XX · II · MMXXVII' }
export function dateParts(value) {
  const date = parseDateOnly(value)
  if (!date) return null
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: date.toLocaleDateString('en-US', { month: 'long' }),
    weekday: date.toLocaleDateString('en-US', { weekday: 'long' }),
    year: String(date.getFullYear()),
    dotted: `${String(date.getMonth() + 1).padStart(2, '0')} · ${String(date.getDate()).padStart(2, '0')} · ${date.getFullYear()}`,
  }
}

export function mapsUrl(address, explicitUrl) {
  if (explicitUrl) return explicitUrl
  if (!address) return null
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}

// Invitation codes are stored as 8 characters; shown as XXXX-XXXX for readability.
export function formatCode(code) {
  if (!code) return ''
  const c = String(code).toUpperCase()
  return c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c
}

export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return ''
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(
    Number(value),
  )
}

export function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
}
