import { useEffect } from 'react'
import { prefersReducedMotion } from '../utils/dom.js'

// Scroll-triggered entrance for the whole site.
// Elements that start below the fold are held back (class "sr-wait"); when they scroll into
// view the class is removed and their entrance animation plays. Elements already visible on
// load keep their normal entrance. Works for content added later (route changes, filters)
// through a MutationObserver, and does nothing for reduced motion.

const RULES = [
  ['sr-left', '.section-head, .article-section h2, .related > h2'],
  ['sr-right', '.callout, .about-split > .about-block'],
  ['sr-zoom', '.result-card, .empty-state, .table-card'],
  ['sr-up', '.footer-brand, .footer-col, .footer-bottom, .article-pager, .about-block > p'],
  ['sr-pop', '.conv-card, .cat-card, .why-card, .article-card, .card, .stat, .history-item, .example, .formula, .stack-list > div'],
]
const SELECTOR = RULES.map((r) => r[1]).join(', ')

function variantFor(el) {
  for (const [cls, sel] of RULES) if (el.matches(sel)) return cls
  return 'sr-pop'
}

export function useScrollReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return undefined
    const root = document.getElementById('root')
    if (!root) return undefined

    const seen = new WeakSet()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.remove('sr-wait')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.06 },
    )

    function prepare(el) {
      if (seen.has(el) || el.closest('.hero, .modal, .navbar')) return
      seen.add(el)
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.96) return // already on screen: leave its own entrance
      const siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0
      el.style.setProperty('--sr-i', String(siblings % 6))
      el.classList.add(variantFor(el), 'sr-wait')
      io.observe(el)
    }

    function scan(node) {
      if (node.nodeType !== 1) return
      if (node.matches(SELECTOR)) prepare(node)
      node.querySelectorAll(SELECTOR).forEach(prepare)
    }

    scan(root)
    const mo = new MutationObserver((muts) => {
      for (const m of muts) m.addedNodes.forEach(scan)
    })
    mo.observe(root, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
}
