/** True when the keyboard event target is somewhere the user types text. */
export function isTypingTarget(el) {
  if (!el || !el.tagName) return false
  const tag = el.tagName.toLowerCase()
  return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable === true
}

/** True while an accessible modal dialog is open (shortcuts should stay quiet). */
export function isModalOpen() {
  return typeof document !== 'undefined' && document.querySelector('[aria-modal="true"]') !== null
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '')
