import { describe, expect, it } from 'vitest'
import { formatCode, formatEventDate, formatTime, mapsUrl } from './format'

describe('format helpers', () => {
  it('formats date-only strings without shifting the day', () => {
    expect(formatEventDate('2027-02-20')).toBe('Saturday, February 20, 2027')
  })
  it('formats 24h times', () => {
    expect(formatTime('13:30:00')).toBe('1:30 PM')
    expect(formatTime('00:05')).toBe('12:05 AM')
  })
  it('builds a maps link unless one is given', () => {
    expect(mapsUrl('Poblacion, Your City')).toBe('https://www.google.com/maps/search/?api=1&query=Poblacion%2C%20Your%20City')
    expect(mapsUrl('x', 'https://maps.app.goo.gl/abc')).toBe('https://maps.app.goo.gl/abc')
    expect(mapsUrl('')).toBeNull()
  })
  it('groups invitation codes', () => {
    expect(formatCode('9curpyx2')).toBe('9CUR-PYX2')
  })
})
