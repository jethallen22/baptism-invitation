import { useState } from 'react'
import { percent } from '../../helpers/dashboard'
import { useElementWidth } from '../../hooks/useElementWidth'
import { ChartTooltip } from './ChartTooltip'

// Tall segmented bar: one whole split into ≤ 6 parts, share printed where it fits, legend of names below.
// parts: [{ key, label, value, color, ink }]
export function SegmentedBar({ parts, label }) {
  const [ref, width] = useElementWidth()
  const [active, setActive] = useState(null)
  const total = parts.reduce((sum, p) => sum + p.value, 0)
  const shown = parts.filter((p) => p.value > 0)
  const blocks = shown.map((p, i) => ({
    ...p,
    share: p.value / total,
    start: shown.slice(0, i).reduce((sum, q) => sum + q.value, 0) / total,
  }))
  const focused = blocks.find((b) => b.key === active)

  return (
    <div>
      <div ref={ref} className="relative">
        <div role="group" aria-label={label} className="viz-wipe flex h-7 gap-[2px]">
          {blocks.map((b) => (
            <div
              key={b.key}
              tabIndex={0}
              role="img"
              aria-label={`${b.label}: ${b.value} (${percent(b.value, total)})`}
              onPointerEnter={() => setActive(b.key)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(b.key)}
              onBlur={() => setActive(null)}
              className="flex min-w-0 items-center rounded-[4px] px-2 text-xs font-semibold tabular-nums outline-offset-2 transition-opacity duration-150"
              style={{
                flex: `${b.value} 1 0`,
                background: b.color,
                color: b.ink,
                opacity: active === null || active === b.key ? 1 : 0.6,
              }}
            >
              {width * b.share >= 44 && percent(b.value, total)}
            </div>
          ))}
        </div>
        {focused && (
          <ChartTooltip
            x={width * (focused.start + focused.share / 2)}
            y={0}
            containerWidth={width}
            value={`${focused.value} · ${percent(focused.value, total)}`}
            label={focused.label}
            color={focused.color}
          />
        )}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {parts.map((p) => (
          <li key={p.key} className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: p.color }} />
            <span className="text-charcoal">{p.label}</span>
            <span className="font-semibold tabular-nums text-charcoal">{p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
