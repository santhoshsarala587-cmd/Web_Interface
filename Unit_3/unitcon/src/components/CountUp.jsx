import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../utils/dom.js'

/** Counts from 0 to `to` once, with an ease-out curve. Shows the final value for reduced motion. */
export default function CountUp({ to, duration = 1300, delay = 500 }) {
  const [value, setValue] = useState(() => (typeof window === 'undefined' || prefersReducedMotion() ? to : 0))
  const raf = useRef(0)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(to)
      return undefined
    }
    let start = 0
    const tick = (now) => {
      if (!start) start = now
      const p = Math.min(1, (now - start) / duration)
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    const t = window.setTimeout(() => {
      raf.current = requestAnimationFrame(tick)
    }, delay)
    return () => {
      window.clearTimeout(t)
      cancelAnimationFrame(raf.current)
    }
  }, [to, duration, delay])

  return <span aria-label={String(to)}>{value}</span>
}
