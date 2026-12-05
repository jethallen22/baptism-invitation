import { describe, expect, it } from 'vitest'
import { escapeCsvCell, toCsv } from './csv'

describe('toCsv', () => {
  it('escapes commas, quotes and newlines', () => {
    expect(escapeCsvCell('Cruz, Ana')).toBe('"Cruz, Ana"')
    expect(escapeCsvCell('She said "hi"')).toBe('"She said ""hi"""')
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"')
  })

  it('neutralises spreadsheet formulas', () => {
    expect(escapeCsvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
    expect(escapeCsvCell('+639170000000')).toBe("'+639170000000")
  })

  it('joins arrays and handles empty values', () => {
    const csv = toCsv(
      [{ name: 'Ana', guests: ['Ben', 'Cy'], note: null }],
      [
        { label: 'Name', value: (r) => r.name },
        { label: 'Guests', value: (r) => r.guests },
        { label: 'Note', value: (r) => r.note },
      ],
    )
    expect(csv).toBe('Name,Guests,Note\r\nAna,Ben; Cy,')
  })
})
