const TONES = {
  positive: 'bg-sage/25 text-sage-deep border-sage/50',
  negative: 'bg-danger/8 text-danger border-danger/25',
  neutral: 'bg-champagne/60 text-charcoal border-beige',
  muted: 'bg-dusty/20 text-dusty-deep border-dusty/40',
}

export function StatusBadge({ status, map }) {
  const entry = map[status] ?? { label: status, tone: 'neutral' }
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${TONES[entry.tone]}`}
    >
      {entry.label}
    </span>
  )
}
