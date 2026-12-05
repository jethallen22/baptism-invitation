import Lenis from 'lenis'
import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'

// Smooth scrolling for the homepage only, driven by GSAP's ticker so ScrollTrigger stays in sync.
export function useLenis() {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  return (target) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (!el) return
    if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.6 })
    else el.scrollIntoView({ behavior: 'auto' })
  }
}
