import { EASE, gsap, SplitText } from '../../lib/gsap'

// Masked line reveal, re-split automatically on resize (SplitText keeps the tween's progress).
export function revealLines(el, { start = 'top 82%', stagger = 0.1, delay = 0, duration = 1.1 } = {}) {
  if (!el) return null
  return SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 105,
        duration,
        delay,
        ease: EASE.out,
        stagger,
        scrollTrigger: { trigger: el, start, once: true },
      }),
  })
}

// One-shot fade and small rise for supporting elements; gaps shrink so the group reads as a wave.
export function fadeUp(targets, trigger, { start = 'top 80%', y = 14, amount = 0.3, delay = 0 } = {}) {
  if (!targets || (Array.isArray(targets) && !targets.length)) return null
  return gsap.from(targets, {
    y,
    opacity: 0,
    duration: 0.9,
    delay,
    ease: EASE.soft,
    stagger: { amount, ease: 'power2.out' },
    scrollTrigger: { trigger, start, once: true },
  })
}
