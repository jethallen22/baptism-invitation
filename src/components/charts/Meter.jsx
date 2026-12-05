import { SERIES } from '../../constants/charts'

// One ratio against its whole; the track is a lighter step of the fill's own hue.
export function Meter({ value, max, label, color = SERIES[0].color }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-2 overflow-hidden rounded-full"
      style={{ background: `color-mix(in srgb, ${color} 16%, transparent)` }}
    >
      <div className="viz-fill h-full rounded-full" style={{ width: `${pct * 100}%`, background: color }} />
    </div>
  )
}
