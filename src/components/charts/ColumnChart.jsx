import { useState } from 'react'
import { CHART, SERIES } from '../../constants/charts'
import { niceTicks } from '../../helpers/dashboard'
import { useElementWidth } from '../../hooks/useElementWidth'
import { ChartTooltip } from './ChartTooltip'

const PAD = { top: 16, right: 8, bottom: 28, left: 30 }

// Column with a 4px rounded cap and a square foot on the baseline.
function columnPath(x, y, w, h) {
  const r = Math.min(4, h, w / 2)
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
}

// Single-series columns; each band is its own hover/focus target. data: [{ label, full, value }].
export function ColumnChart({ data, valueLabel, height = 200, color = SERIES[0].color }) {
  const [ref, width] = useElementWidth()
  const [active, setActive] = useState(null)
  const n = data.length
  const plotW = Math.max(0, width - PAD.left - PAD.right)
  const plotH = height - PAD.top - PAD.bottom
  const band = n ? plotW / n : 0
  const barW = Math.min(24, band * 0.62)
  const ticks = niceTicks(Math.max(...data.map((d) => d.value)), 3)
  const yMax = ticks.at(-1)
  const y = (v) => PAD.top + plotH - (v / yMax) * plotH
  const labelEvery = Math.max(1, Math.ceil(48 / Math.max(band, 1)))
  // Delays shrink along the row (ease-out on the delay itself) so the columns rise as a wave, not a queue.
  const delayOf = (i) => Math.round(260 * (1 - (1 - i / Math.max(1, n - 1)) ** 2))
  const point = active === null ? null : data[active]

  return (
    <div ref={ref} className="relative">
      {width > 0 && (
        <svg width={width} height={height} className="block overflow-visible">
          {ticks.map((t) => (
            <g key={t} aria-hidden="true">
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke={CHART.grid} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill={CHART.axis} className="tabular-nums">
                {t}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx = PAD.left + band * i + band / 2
            const h = y(0) - y(d.value)
            return (
              <g
                key={d.full}
                tabIndex={0}
                role="img"
                aria-label={`${d.full}: ${d.value} ${valueLabel.toLowerCase()}`}
                className="outline-none [&:focus-visible>rect]:stroke-navy"
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <rect x={cx - band / 2} y={PAD.top} width={band} height={plotH} fill="transparent" strokeWidth="1" rx="6" />
                {d.value > 0 && (
                  <path
                    d={columnPath(cx - barW / 2, y(d.value), barW, h)}
                    fill={color}
                    opacity={active === null || active === i ? 1 : 0.55}
                    className="viz-grow transition-opacity duration-150"
                    style={{ '--i-delay': `${delayOf(i)}ms` }}
                  />
                )}
                {i % labelEvery === (n - 1) % labelEvery && (
                  <text x={cx} y={height - 8} textAnchor="middle" fontSize="11" fill={CHART.axis} aria-hidden="true">
                    {d.label}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      )}
      {point && (
        <ChartTooltip
          x={PAD.left + band * active + band / 2}
          y={y(point.value)}
          containerWidth={width}
          value={`${point.value} ${valueLabel.toLowerCase()}`}
          label={point.full}
          color={color}
        />
      )}
    </div>
  )
}
