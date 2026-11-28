import { converters } from '../data/converters.js'
import { convertDetailed } from '../utils/convert.js'
import { formatNumber } from '../utils/formatResult.js'
import NumberDisplay from './NumberDisplay.jsx'

const QUICK = [1, 10, 100, 1000]

export default function QuickConversions({ converterKey, from, to, weighting, onPick }) {
  const conv = converters[converterKey]
  const a = conv.units[from]
  const b = conv.units[to]
  return (
    <section className="card" aria-labelledby="quick-title">
      <div className="card-head">
        <h2 id="quick-title">Quick conversions</h2>
        <span className="card-hint">Select one to use it as the value</span>
      </div>
      <ul className="quick-grid">
        {QUICK.map((m) => {
          const r = convertDetailed(converterKey, m, from, to, weighting ? { weighting } : {})
          return (
            <li key={m}>
              <button type="button" className="quick-item" onClick={() => onPick(String(m))} aria-label={`Use ${m} ${a.label}`}>
                <span className="quick-input">{formatNumber(m)} {a.symbol}</span>
                <span className="quick-output">
                  {r.ok ? <><NumberDisplay text={formatNumber(r.value)} /> {b.symbol}</> : <span className="muted">Needs wR</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
