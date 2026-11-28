import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { normalize } from '../utils/search.js'
import { useOnClickOutside } from '../hooks/useOnClickOutside.js'
import Icon from './Icon.jsx'

/**
 * Searchable unit dropdown (combobox pattern).
 * units: [{ key, label, symbol, group? }] already in display order.
 */
export default function UnitSelector({ label, units, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const wrapRef = useRef(null)
  const btnRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const uid = useId()
  const labelId = `${uid}-label`
  const listId = `${uid}-list`

  const selected = units.find((u) => u.key === value)

  const filtered = useMemo(() => {
    const q = normalize(query)
    if (!q) return units
    return units.filter((u) => normalize(u.label).includes(q) || normalize(u.symbol).includes(q) || normalize(u.key).includes(q))
  }, [units, query])

  const close = useCallback((refocus = false) => {
    setOpen(false)
    setQuery('')
    if (refocus) btnRef.current?.focus()
  }, [])
  const closeOutside = useCallback(() => close(false), [close])
  useOnClickOutside(wrapRef, closeOutside, open)

  useEffect(() => {
    if (open) {
      const idx = Math.max(0, units.findIndex((u) => u.key === value))
      setActive(idx)
      inputRef.current?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => setActive(0), [query])

  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector('[aria-selected="true"][data-active="true"], [data-active="true"]')?.scrollIntoView?.({ block: 'nearest' })
  }, [active, open])

  function choose(u) {
    if (!u) return
    onChange(u.key)
    close(true)
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (filtered.length) setActive((a) => (a + 1) % filtered.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (filtered.length) setActive((a) => (a - 1 + filtered.length) % filtered.length)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setActive(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setActive(Math.max(0, filtered.length - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(filtered[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close(true)
    } else if (e.key === 'Tab') {
      close(false)
    }
  }

  function onButtonKeyDown(e) {
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      setOpen(true)
    }
  }

  // Render group headings when units are grouped (digital storage, radiation).
  let lastGroup = null
  return (
    <div className={`unit-selector ${open ? 'open' : ''}`} ref={wrapRef}>
      <span className="field-label" id={labelId}>{label}</span>
      <button
        ref={btnRef}
        type="button"
        className="unit-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${uid}-value`}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={onButtonKeyDown}
      >
        <span className="unit-trigger-text" id={`${uid}-value`}>
          <span className="unit-trigger-name">{selected?.label}</span>
          <span className="unit-trigger-symbol">{selected?.symbol}</span>
        </span>
        <Icon name="chevron-down" size={18} className="unit-chevron" />
      </button>

      {open && (
        <div className="unit-pop">
          <div className="unit-search">
            <Icon name="search" size={16} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Search units"
              aria-label={`Search ${label.toLowerCase()} units`}
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={filtered[active] ? `${uid}-opt-${filtered[active].key}` : undefined}
              autoComplete="off"
              spellCheck="false"
            />
          </div>
          <ul id={listId} role="listbox" aria-labelledby={labelId} className="unit-list" ref={listRef}>
            {filtered.length === 0 && <li className="unit-none" role="presentation">No units match “{query}”.</li>}
            {filtered.map((u, i) => {
              const header = u.group && u.group !== lastGroup ? u.group : null
              lastGroup = u.group
              return [
                header && <li key={`h-${u.group}`} role="presentation" className="unit-group">{header}</li>,
                <li
                  key={u.key}
                  id={`${uid}-opt-${u.key}`}
                  role="option"
                  aria-selected={u.key === value}
                  data-active={i === active}
                  style={{ '--i': Math.min(i, 9) }}
                  className={`unit-option ${i === active ? 'is-active' : ''} ${u.key === value ? 'is-selected' : ''}`}
                  onMouseMove={() => i !== active && setActive(i)}
                  onClick={() => choose(u)}
                >
                  <span className="unit-option-name">{u.label}</span>
                  <span className="unit-option-symbol">{u.symbol}</span>
                  {u.key === value && <Icon name="check" size={16} className="unit-check" />}
                </li>,
              ]
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
