import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { prefersReducedMotion } from '../utils/dom.js'
import { Link, useNavigate } from 'react-router-dom'
import { categoryGroups, converters } from '../data/converters.js'
import { search } from '../utils/search.js'
import { useDebounce } from '../hooks/useDebounce.js'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icon.jsx'

const POPULAR = ['length', 'weight', 'temperature', 'volume', 'speed', 'area']
const EXAMPLES = ['kg', 'psi', 'voltage', 'kilometer']

function converterItem(key, unit) {
  const c = converters[key]
  return {
    id: `c-${key}`,
    type: 'converter',
    title: `${c.label} Converter`,
    subtitle: unit ? `Matches ${unit.label} (${unit.symbol})` : c.description,
    icon: c.iconName,
    to: `/convert/${key}`,
  }
}

function groupItem(g) {
  return {
    id: `g-${g.key}`,
    type: 'category',
    title: g.label,
    subtitle: `${g.converters.length} converters`,
    icon: g.icon,
    to: `/category/${g.key}`,
  }
}

/**
 * Search field + result list shared by the global search modal and the homepage hero.
 * variant="modal": always shows a list (suggestions when empty).
 * variant="hero": shows a dropdown only while there is a query.
 */
export default function SearchBox({ variant = 'modal', autoFocus = false, onNavigate, placeholder = 'Search converters, units or symbols', placeholders }) {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [active, setActive] = useState(0)
  const debounced = useDebounce(query, 90)
  const navigate = useNavigate()
  const { recent } = useStore()
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const uid = useId()
  const listId = `${uid}-list`

  const q = debounced.trim()

  // Optional rotating hint text while the field is idle.
  const [hint, setHint] = useState(0)
  useEffect(() => {
    if (!placeholders || placeholders.length < 2 || query || focused || prefersReducedMotion()) return undefined
    const id = window.setInterval(() => setHint((h) => (h + 1) % placeholders.length), 2600)
    return () => window.clearInterval(id)
  }, [placeholders, query, focused])
  const shownPlaceholder = placeholders ? placeholders[hint % placeholders.length] : placeholder

  const sections = useMemo(() => {
    if (q) {
      const { converters: cs, groups } = search(q)
      const out = []
      if (cs.length) out.push({ title: 'Converters', items: cs.map((r) => converterItem(r.entry.key, r.unit)) })
      if (groups.length) out.push({ title: 'Categories', items: groups.map((r) => groupItem(r.group)) })
      return out
    }
    if (variant === 'hero') return []
    const out = []
    const rec = recent.slice(0, 3)
    if (rec.length) out.push({ title: 'Recently used', items: rec.map((k) => converterItem(k)) })
    out.push({ title: 'Popular', items: POPULAR.filter((k) => !rec.includes(k)).slice(0, 5).map((k) => converterItem(k)) })
    return out
  }, [q, variant, recent])

  const flat = useMemo(() => sections.flatMap((s) => s.items), [sections])
  const showList = variant === 'modal' || (focused && q.length > 0)
  const noResults = q.length > 0 && flat.length === 0

  useEffect(() => setActive(0), [q])

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  // Keep the highlighted option visible.
  useEffect(() => {
    const el = listRef.current?.querySelector('[aria-selected="true"]')
    el?.scrollIntoView?.({ block: 'nearest' })
  }, [active, flat])

  function go(item) {
    if (!item) return
    onNavigate?.()
    navigate(item.to)
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (flat.length) setActive((a) => (a + 1) % flat.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (flat.length) setActive((a) => (a - 1 + flat.length) % flat.length)
    } else if (e.key === 'Enter') {
      if (flat[active]) {
        e.preventDefault()
        go(flat[active])
      }
    } else if (e.key === 'Escape' && variant === 'hero') {
      setQuery('')
      inputRef.current?.blur()
    }
  }

  let offset = 0
  return (
    <div className={`search-box search-${variant}`}>
      <div className="search-field">
        <Icon name="search" size={20} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={shownPlaceholder}
          aria-label="Search converters, units or symbols"
          role="combobox"
          aria-expanded={showList && flat.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && flat[active] ? `${uid}-opt-${active}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          enterKeyHint="go"
        />
        {query && (
          <button type="button" className="icon-btn small" aria-label="Clear search" onClick={() => { setQuery(''); inputRef.current?.focus() }}>
            <Icon name="x" size={16} />
          </button>
        )}
      </div>

      {showList && (
        <div className="search-results" ref={listRef} onMouseDown={(e) => e.preventDefault()}>
          <div id={listId} role="listbox" aria-label="Search results">
            {sections.map((section) => {
              const start = offset
              offset += section.items.length
              return (
                <div className="search-section" key={section.title} role="presentation">
                  <div className="search-section-title" role="presentation">{section.title}</div>
                  {section.items.map((item, i) => {
                    const idx = start + i
                    return (
                      <div
                        key={item.id}
                        id={`${uid}-opt-${idx}`}
                        role="option"
                        aria-selected={idx === active}
                        className={`search-item ${idx === active ? 'is-active' : ''}`}
                        onMouseMove={() => idx !== active && setActive(idx)}
                      >
                        <Link to={item.to} tabIndex={-1} onClick={() => onNavigate?.()}>
                          <span className="search-item-icon"><Icon name={item.icon} size={18} /></span>
                          <span className="search-item-text">
                            <span className="search-item-title">{item.title}</span>
                            {item.subtitle && <span className="search-item-sub">{item.subtitle}</span>}
                          </span>
                          <span className="search-item-type">{item.type === 'category' ? 'Category' : 'Converter'}</span>
                        </Link>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
          {noResults && (
            <div className="search-empty" role="status">
              <p><strong>No converters match “{q}”.</strong></p>
              <p>Search by converter name, unit name or symbol. Try:</p>
              <div className="search-examples">
                {EXAMPLES.map((ex) => (
                  <button type="button" key={ex} className="chip chip-button" onClick={() => { setQuery(ex); inputRef.current?.focus() }}>{ex}</button>
                ))}
                <span className="search-examples-sep">or a category such as</span>
                {[categoryGroups[1].name, categoryGroups[5].name].map((ex) => (
                  <button type="button" key={ex} className="chip chip-button" onClick={() => { setQuery(ex); inputRef.current?.focus() }}>{ex}</button>
                ))}
              </div>
            </div>
          )}
          {/* Announce result count to screen readers. */}
          <div className="sr-only" role="status" aria-live="polite">
            {q ? (flat.length ? `${flat.length} result${flat.length === 1 ? '' : 's'}` : 'No results') : ''}
          </div>
        </div>
      )}
    </div>
  )
}
