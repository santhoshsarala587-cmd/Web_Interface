import { useState } from 'react'
import { Link } from 'react-router-dom'
import { converters } from '../data/converters.js'
import { useConverterHistory } from '../hooks/useConverterHistory.js'
import Icon from './Icon.jsx'
import EmptyState from './EmptyState.jsx'
import NumberDisplay from './NumberDisplay.jsx'

export function timeAgo(t, now = Date.now()) {
  const s = Math.max(0, Math.round((now - t) / 1000))
  if (s < 45) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} hr ago`
  const d = Math.round(h / 24)
  if (d < 7) return `${d} day${d === 1 ? '' : 's'} ago`
  return new Date(t).toLocaleDateString()
}

export function repeatLink(h) {
  const p = new URLSearchParams({ from: h.from, to: h.to, v: h.input })
  if (h.weighting) p.set('w', h.weighting)
  return `/convert/${h.converterKey}?${p.toString()}`
}

export default function History({ limit, title = 'Recent conversions', showClear = true, converterKey, showAllLink = false }) {
  const { history, removeHistory, clearHistory } = useConverterHistory()
  const [leaving, setLeaving] = useState(() => new Set())
  const [confirming, setConfirming] = useState(false)
  const scoped = converterKey ? history.filter((h) => h.converterKey === converterKey) : history
  const items = limit ? scoped.slice(0, limit) : scoped

  function remove(id) {
    setLeaving((s) => new Set(s).add(id))
    window.setTimeout(() => {
      removeHistory(id)
      setLeaving((s) => {
        const n = new Set(s)
        n.delete(id)
        return n
      })
    }, 200)
  }

  return (
    <section className="library-section" aria-labelledby="history-title">
      <div className="section-head">
        <h2 id="history-title">{title}</h2>
        <div className="section-actions">
          {showAllLink && history.length > 0 && <Link to="/favorites" className="text-link">View all</Link>}
          {showClear && history.length > 0 && (
            confirming ? (
              <>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => { clearHistory(); setConfirming(false) }}>
                  <Icon name="trash" size={15} /> Delete all {history.length}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>Cancel</button>
              </>
            ) : (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(true)}>
                <Icon name="trash" size={15} /> Clear history
              </button>
            )
          )}
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyState icon="history" title="No conversions yet">
          {converterKey ? 'Conversions you make here are saved automatically, or press “Save to history”.' : 'Conversions you make are saved here, on this device only.'}
        </EmptyState>
      ) : (
        <ul className="history-list">
          {items.map((h) => {
            const conv = converters[h.converterKey]
            return (
              <li key={h.id} className={`history-item ${leaving.has(h.id) ? 'is-leaving' : ''}`}>
                <span className="history-icon"><Icon name={conv.iconName} size={18} /></span>
                <span className="history-text">
                  <span className="history-main">
                    {h.input} {conv.units[h.from].symbol} <span className="history-eq">=</span>{' '}
                    <strong><NumberDisplay text={h.result} /> {conv.units[h.to].symbol}</strong>
                  </span>
                  <span className="history-sub">{conv.label} · {timeAgo(h.t)}</span>
                </span>
                <Link to={repeatLink(h)} className="btn btn-secondary btn-sm" aria-label={`Repeat ${conv.label} conversion of ${h.input} ${conv.units[h.from].label}`}>
                  <Icon name="reset" size={14} /> Repeat
                </Link>
                <button type="button" className="icon-btn small history-delete" onClick={() => remove(h.id)} aria-label={`Delete ${h.input} ${conv.units[h.from].label} conversion from history`} title="Delete">
                  <Icon name="trash" size={16} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
