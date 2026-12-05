// One floating readout for hover and keyboard focus: value first, label second, keyed by a short line.
export function ChartTooltip({ x, y, containerWidth, value, label, color }) {
  // Keep the centred readout inside the card (it is at most ~180px wide).
  const left = Math.min(Math.max(x, 90), Math.max(90, containerWidth - 90))
  return (
    <div
      className="pointer-events-none absolute z-10 w-max -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-navy px-3 py-2 shadow-[0_8px_24px_-8px_rgba(38,56,74,.5)]"
      style={{ left, top: y - 10 }}
    >
      <p className="text-sm font-semibold leading-tight text-ivory">{value}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs leading-tight text-ivory/75">
        {color && <span aria-hidden="true" className="h-0.5 w-2.5 rounded-full" style={{ background: color }} />}
        {label}
      </p>
    </div>
  )
}
