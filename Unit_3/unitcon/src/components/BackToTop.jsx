import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { prefersReducedMotion } from '../utils/dom.js'

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

/** Floating button that appears after scrolling down. */
export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <button type="button" className={`back-to-top ${visible ? 'visible' : ''}`} onClick={scrollToTop} aria-label="Back to top" tabIndex={visible ? 0 : -1}>
      <Icon name="arrow-up" size={20} />
    </button>
  )
}
