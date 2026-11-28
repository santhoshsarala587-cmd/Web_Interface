import { useMemo, useState } from 'react'
import { converters } from '../data/converters.js'
import { convertDetailed, convertToAll } from '../utils/convert.js'
import { formatForCopy, formatNumber } from '../utils/formatResult.js'
import Icon from './Icon.jsx'
import NumberDisplay from './NumberDisplay.jsx'

const LADDER = [1, 2, 5, 10, 20, 50, 100, 500, 1000]

/**
 * Two views of the same data:
 *  - All units: the entered value converted into every unit of this converter.
 *  - Value ladder: common values for the selected from → to pair.
 */
export default function ConversionTable({ converterKey, value, from, to, weighting, onCopy }) {
  const [mode, setMode] = useState('all')
  const conv = converters[converterKey]
  const fromSymbol = conv.units[from].symbol
  const toSymbol = conv.units[to].symbol

  const allRows = useMemo(
    () => (value === null ? [] : convertToAll(converterKey, value, from, weighting ? { weighting } : {})),
    [converterKey, value, from, weighting],
  )
  const ladderRows = useMemo(
    () =>
      LADDER.map((v) => {
        const r = convertDetailed(converterKey, v, from, to, weighting ? { weighting } : {})
        return { input: v, ok: r.ok, value: r.ok ? r.value : null, code: r.ok ? null : r.code }
      }),
    [converterKey, from, to, weighting],
  )

  return (
    <section className="card table-card" aria-labelledby="table-title">
      <div className="card-head">
        <h2 id="table-title">Conversion table</h2>
        <div className="segmented" role="group" aria-label="Table view">
          <button type="button" className={mode === 'all' ? 'is-on' : ''} aria-pressed={mode === 'all'} onClick={() => setMode('all')}>All units</button>
          <button type="button" className={mode === 'ladder' ? 'is-on' : ''} aria-pressed={mode === 'ladder'} onClick={() => setMode('ladder')}>Common values</button>
        </div>
      </div>

      <div className="table-scroll" tabIndex={0} role="region" aria-label={mode === 'all' ? 'All unit comparison table' : 'Common values table'}>
        {mode === 'all' ? (
          value === null ? (
            <p className="table-empty">Enter a valid value to compare it across every unit.</p>
          ) : (
            <table key="all" className="conv-table">
              <thead>
                <tr><th scope="col">Unit</th><th scope="col">Symbol</th><th scope="col" className="num">{formatNumber(value, { maxSig: 12 })} {fromSymbol} equals</th><th scope="col"><span className="sr-only">Copy</span></th></tr>
              </thead>
              <tbody>
                {allRows.map((r, i) => (
                  <tr key={r.key} style={{ '--i': i }} className={`${r.key === to ? 'is-target' : ''} ${r.key === from ? 'is-source' : ''}`}>
                    <th scope="row">
                      {r.label}
                      {r.key === from && <span className="tag">source</span>}
                      {r.key === to && r.key !== from && <span className="tag tag-accent">selected</span>}
                    </th>
                    <td className="sym">{r.symbol}</td>
                    <td className="num">{r.ok ? <NumberDisplay text={formatNumber(r.value)} /> : <span className="muted">Needs wR</span>}</td>
                    <td className="act">
                      {r.ok && (
                        <button type="button" className="icon-btn small" onClick={() => onCopy(formatForCopy(r.value), `${r.label} value`)} aria-label={`Copy ${r.label} value`}>
                          <Icon name="copy" size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : (
          <table key="ladder" className="conv-table">
            <thead>
              <tr><th scope="col">{conv.units[from].label} ({fromSymbol})</th><th scope="col" className="num">{conv.units[to].label} ({toSymbol})</th><th scope="col"><span className="sr-only">Copy</span></th></tr>
            </thead>
            <tbody>
              {ladderRows.map((r, i) => (
                <tr key={r.input} style={{ '--i': i }}>
                  <th scope="row">{formatNumber(r.input)} {fromSymbol}</th>
                  <td className="num">{r.ok ? <NumberDisplay text={formatNumber(r.value)} /> : <span className="muted">Needs wR</span>}</td>
                  <td className="act">
                    {r.ok && (
                      <button type="button" className="icon-btn small" onClick={() => onCopy(formatForCopy(r.value), 'Value')} aria-label={`Copy value for ${formatNumber(r.input)} ${fromSymbol}`}>
                        <Icon name="copy" size={15} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}
