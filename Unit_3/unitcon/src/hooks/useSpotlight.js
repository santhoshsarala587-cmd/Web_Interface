import { useEffect } from 'react'
import { trail } from '../utils/burst.js'
import { isTypingTarget } from '../utils/dom.js'

const SELECTOR = '.conv-card, .cat-card, .why-card, .article-card, .stat'

/** Feeds the pointer position to cards (as CSS variables) for the hover spotlight. One listener for the whole app. */
export function useSpotlight() {
  useEffect(() => {
    if (window.matchMedia?.('(hover: none)').matches) return undefined
    const onMove = (e) => {
      if (e.pointerType === 'mouse' && !isTypingTarget(e.target)) trail(e.clientX, e.clientY)
      const el = e.target.closest?.(SELECTOR)
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
      // Gentle 3D tilt toward the pointer.
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`)
      el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => document.removeEventListener('pointermove', onMove)
  }, [])
}

const RIPPLE_TARGETS = '.btn, .group-tab, .swap-btn, .chip-link, .quick-item'

/** Material-style ripple on buttons. */
export function useRipple() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const onDown = (e) => {
      const el = e.target.closest?.(RIPPLE_TARGETS)
      if (!el || el.disabled) return
      const r = el.getBoundingClientRect()
      const size = Math.max(r.width, r.height) * 2
      const dot = document.createElement('span')
      dot.className = 'ripple'
      dot.setAttribute('aria-hidden', 'true')
      dot.style.width = dot.style.height = `${size}px`
      dot.style.left = `${e.clientX - r.left - size / 2}px`
      dot.style.top = `${e.clientY - r.top - size / 2}px`
      el.appendChild(dot)
      window.setTimeout(() => dot.remove(), 650)
    }
    document.addEventListener('pointerdown', onDown, { passive: true })
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])
}
