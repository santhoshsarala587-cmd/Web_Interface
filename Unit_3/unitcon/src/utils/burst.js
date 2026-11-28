import { prefersReducedMotion } from './dom.js'

const COLORS = ['var(--accent)', 'var(--cyan)', 'var(--success)', 'var(--warn)']

/** Short particle burst at a screen position. Purely decorative; skipped for reduced motion. */
export function burst(x, y, { count = 14, colors = COLORS, spread = 80 } = {}) {
  if (typeof document === 'undefined' || prefersReducedMotion()) return
  const wrap = document.createElement('span')
  wrap.className = 'burst'
  wrap.setAttribute('aria-hidden', 'true')
  wrap.style.left = `${x}px`
  wrap.style.top = `${y}px`
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.5
    const d = spread * (0.55 + Math.random() * 0.75)
    const dot = document.createElement('i')
    dot.style.setProperty('--dx', `${Math.cos(a) * d}px`)
    dot.style.setProperty('--dy', `${Math.sin(a) * d}px`)
    dot.style.setProperty('--c', colors[i % colors.length])
    dot.style.setProperty('--s', `${5 + Math.random() * 6}px`)
    dot.style.animationDelay = `${Math.random() * 60}ms`
    wrap.appendChild(dot)
  }
  document.body.appendChild(wrap)
  window.setTimeout(() => wrap.remove(), 950)
}

export function burstFromElement(el, options) {
  if (!el?.getBoundingClientRect) return
  const r = el.getBoundingClientRect()
  burst(r.left + r.width / 2, r.top + r.height / 2, options)
}

let lastTrail = 0
/** A single bubble that drifts up from the pointer (used on the hero). Throttled. */
export function trail(x, y) {
  const now = performance.now()
  if (now - lastTrail < 70 || prefersReducedMotion()) return
  lastTrail = now
  const dot = document.createElement('i')
  dot.className = 'trail-dot'
  dot.setAttribute('aria-hidden', 'true')
  dot.style.left = `${x}px`
  dot.style.top = `${y}px`
  dot.style.setProperty('--s', `${6 + Math.random() * 8}px`)
  dot.style.setProperty('--dx', `${(Math.random() - 0.5) * 50}px`)
  dot.style.setProperty('--c', COLORS[Math.floor(Math.random() * 2)])
  document.body.appendChild(dot)
  window.setTimeout(() => dot.remove(), 1100)
}
