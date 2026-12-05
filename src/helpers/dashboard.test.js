import { describe, expect, it } from 'vitest'
import { countsByDay, cumulativeByDay, daysUntil, niceTicks, percent } from './dashboard'

const today = new Date(2026, 11, 5, 15, 30) // Dec 5, mid-afternoon

describe('dashboard helpers', () => {
  it('builds a running total from the first day through today, filling quiet days', () => {
    const rows = [
      { date: new Date(2026, 11, 3, 9), value: 2 },
      { date: new Date(2026, 11, 1, 20), value: 3 },
      { date: new Date(2026, 11, 3, 18), value: 1 },
    ]
    expect(cumulativeByDay(rows, today).map((d) => d.value)).toEqual([3, 3, 6, 6, 6])
    expect(cumulativeByDay([], today)).toEqual([])
  })

  it('counts timestamps into the last N days and ignores older ones', () => {
    const series = countsByDay([new Date(2026, 11, 5, 1), new Date(2026, 11, 5, 23), new Date(2026, 11, 3), new Date(2026, 10, 1)], 3, today)
    expect(series.map((d) => d.value)).toEqual([1, 0, 2])
    expect(series[2].date.getDate()).toBe(5)
  })

  it('counts whole days until a date-only string', () => {
    expect(daysUntil('2026-12-05', today)).toBe(0)
    expect(daysUntil('2027-02-20', today)).toBe(77)
    expect(daysUntil('2026-12-01', today)).toBe(-4)
    expect(daysUntil('', today)).toBeNull()
  })

  it('picks clean whole-number ticks that cover the max', () => {
    expect(niceTicks(48)).toEqual([0, 20, 40, 60])
    expect(niceTicks(3)).toEqual([0, 1, 2, 3])
    expect(niceTicks(0)).toEqual([0, 1])
  })

  it('formats shares', () => {
    expect(percent(1, 3)).toBe('33%')
    expect(percent(0, 0)).toBe('0%')
  })
})
