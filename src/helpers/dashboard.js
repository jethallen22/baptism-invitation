import { parseDateOnly } from './format'

const DAY_MS = 86_400_000

function startOfDay(value) {
  const d = new Date(value)
  d.setHours(0, 0, 0, 0)
  return d
}

function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n) // calendar step, so DST changes never skip or repeat a day
  return d
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

// Running total per day, from the first row's day through today. Rows: [{ date, value }].
export function cumulativeByDay(rows, today = new Date()) {
  if (!rows.length) return []
  const sorted = [...rows].sort((a, b) => new Date(a.date) - new Date(b.date))
  const end = startOfDay(today)
  const series = []
  let total = 0
  let i = 0
  for (let day = startOfDay(sorted[0].date); day <= end; day = addDays(day, 1)) {
    while (i < sorted.length && sameDay(new Date(sorted[i].date), day)) total += sorted[i++].value
    series.push({ date: day, value: total })
  }
  return series
}

// Count of timestamps per day for the last `days` days, oldest first, ending today.
export function countsByDay(timestamps, days, today = new Date()) {
  const end = startOfDay(today)
  const series = Array.from({ length: days }, (_, k) => ({ date: addDays(end, k - days + 1), value: 0 }))
  for (const t of timestamps) {
    const hit = series.find((s) => sameDay(s.date, new Date(t)))
    if (hit) hit.value += 1
  }
  return series
}

// Whole days from today until a date-only string; negative once it has passed.
export function daysUntil(dateOnly, today = new Date()) {
  const target = parseDateOnly(dateOnly)
  if (!target) return null
  return Math.round((target - startOfDay(today)) / DAY_MS)
}

// Clean axis ticks from 0 up to at least `max` (1, 2, 5 × 10ⁿ steps).
export function niceTicks(max, count = 4) {
  if (!(max > 0)) return [0, 1]
  const raw = max / count
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw)
  const unit = Math.max(1, step) // counts are whole numbers
  const ticks = []
  for (let v = 0; v < max + unit; v += unit) ticks.push(v)
  return ticks
}

// Share of a whole as a rounded percent string; '0%' for an empty whole.
export function percent(part, whole) {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : '0%'
}
