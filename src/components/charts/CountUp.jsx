import { useEffect, useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const fmt = new Intl.NumberFormat('en-US')

// Counts from the last shown value to `value` once (ease-out). The visible digits are written
// directly to the DOM so React never fights the animation; screen readers get the final value.
export function CountUp({ value, suffix = '', delay = 0, duration = 900 }) {
  const ref = useRef(null)
  const from = useRef(0)
  const reduce = useReducedMotion()
  const final = `${fmt.format(value)}${suffix}`

  useLayoutEffect(() => {
    if (ref.current) ref.current.textContent = reduce ? final : `${fmt.format(from.current)}${suffix}`
  }, [final, reduce, suffix])

  useEffect(() => {
    const el = ref.current
    if (!el || reduce) {
      from.current = value
      return
    }
    const start = performance.now() + delay
    const begin = from.current
    let frame
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      // remember what is on screen, so an interrupted count resumes from here instead of jumping
      from.current = Math.round(begin + (value - begin) * (1 - (1 - t) ** 3))
      el.textContent = `${fmt.format(from.current)}${suffix}`
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, suffix, delay, duration, reduce])

  return (
    <>
      <span ref={ref} aria-hidden="true" />
      <span className="sr-only">{final}</span>
    </>
  )
}
