import { useState } from 'react'
import { CHART, SERIES } from '../../constants/charts'
import { niceTicks } from '../../helpers/dashboard'
import { useElementWidth } from '../../hooks/useElementWidth'
import { ChartTooltip } from './ChartTooltip'

const PAD = { top: 18, right: 18, bottom: 28, left: 36 }
const shortDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

// Single-series line + 10% area over days, with a snapping crosshair (pointer and arrow keys).
export function AreaTrend({ data, valueLabel, height = 220, color = SERIES[0].color }) {
  const [ref, width] = useElementWidth()
  const [active, setActive] = useState(null)
  const n = data.length
  const plotW = Math.max(0, width - PAD.left - PAD.right)
  const plotH = height - PAD.top - PAD.bottom
  const ticks = niceTicks(Math.max(...data.map((d) => d.value)))
  const yMax = ticks.at(-1)
  const x = (i) => PAD.left + (n > 1 ? (i * plotW) / (n - 1) : plotW)
  const y = (v) => PAD.top + plotH - (v / yMax) * plotH
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join('')
  const area = `${line}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`
  const labelIdx = [...new Set([0, Math.floor((n - 1) / 2), n - 1])]
  const last = data[n - 1]

  const pick = (clientX, rect) =>
    setActive(n > 1 ? Math.min(n - 1, Math.max(0, Math.round(((clientX - rect.left - PAD.left) / plotW) * (n - 1)))) : 0)

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    setActive((i) => Math.min(n - 1, Math.max(0, (i ?? n - 1) + (e.key === 'ArrowRight' ? 1 : -1))))
  }

  const point = active === null ? null : data[active]

  return (
    <div
      ref={ref}
      className="relative outline-offset-4"
      tabIndex={0}
      role="group"
      aria-label={`${valueLabel} by day. Use the arrow keys to read each day.`}
      onKeyDown={onKeyDown}
      onFocus={() => setActive(n - 1)}
      onBlur={() => setActive(null)}
    >
      {width > 0 && (
        <svg width={width} height={height} className="block overflow-visible" aria-hidden="true">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke={CHART.grid} />
              <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill={CHART.axis} className="tabular-nums">
                {t}
              </text>
            </g>
          ))}
          {labelIdx.map((i) => (
            <text key={i} x={x(i)} y={height - 8} fontSize="11" fill={CHART.axis} textAnchor={n === 1 ? 'end' : i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>
              {shortDate(data[i].date)}
            </text>
          ))}
          {n > 1 && <path d={area} fill={color} fillOpacity="0.1" className="viz-fade" />}
          {n > 1 && (
            <path d={line} pathLength="1" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="viz-draw" />
          )}
          {point && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} stroke={CHART.axis} strokeOpacity="0.45" />}
          <circle
            cx={x(point ? active : n - 1)}
            cy={y((point ?? last).value)}
            r="4.5"
            fill={color}
            stroke={CHART.surface}
            strokeWidth="2"
            className="viz-fade"
          />
          {!point && (
            <text x={x(n - 1) - 10} y={y(last.value) - 12} textAnchor="end" fontSize="12" fontWeight="600" fill="#37332f" className="viz-fade">
              {last.value}
            </text>
          )}
          <rect
            x={PAD.left - 8}
            y={0}
            width={plotW + 16}
            height={height}
            fill="transparent"
            onPointerMove={(e) => pick(e.clientX, e.currentTarget.ownerSVGElement.getBoundingClientRect())}
            onPointerLeave={() => setActive(null)}
          />
        </svg>
      )}
      {point && (
        <ChartTooltip
          x={x(active)}
          y={y(point.value)}
          containerWidth={width}
          value={`${point.value} ${valueLabel.toLowerCase()}`}
          label={shortDate(point.date)}
          color={color}
        />
      )}
    </div>
  )
}
