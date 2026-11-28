import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { burstFromElement } from '../utils/burst.js'
import NumberDisplay from './NumberDisplay.jsx'

/** The large animated result. Updates immediately; animation is cosmetic only. */
function useCopied() {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  async function run(fn, el) {
    const ok = await fn()
    if (ok === false) return
    burstFromElement(el)
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1600)
  }
  return [copied, run]
}

export default function ResultCard({ conversion, onCopyResult, onCopyFormula, onSave }) {
  const [copiedResult, runResult] = useCopied()
  const [copiedFormula, runFormula] = useCopied()
  const { outcome, ok, display, equation, formula, unitEquation, toUnit, fromUnit } = conversion
  const placeholder =
    outcome.kind === 'empty' ? 'Enter a value to see the result' : outcome.message

  return (
    <div className={`result-card ${ok ? '' : 'is-idle'}`}>
      <div className="ruler" aria-hidden="true" />
      <span key={display} className="result-flash" aria-hidden="true" />
      <p className="result-label">Result</p>

      {ok ? (
        <>
          <p className="result-line">
            <span key={display} className="result-value"><NumberDisplay text={display} /></span>
            <span className="result-symbol">{toUnit.symbol}</span>
          </p>
          <p className="result-unit">{toUnit.label}</p>
          <p className="result-equation">{equation}</p>
          {unitEquation && <p className="result-ratio">{unitEquation}</p>}
          {formula && <p className="result-formula"><span>Formula</span><code>{formula}</code></p>}
          <div className="result-actions">
            <button type="button" className={`btn btn-primary btn-sm ${copiedResult ? 'is-done' : ''}`} onClick={(e) => runResult(onCopyResult, e.currentTarget)}>
              <Icon name={copiedResult ? 'check' : 'copy'} size={16} className={copiedResult ? 'tick' : ''} /> {copiedResult ? 'Copied' : 'Copy result'}
            </button>
            <button type="button" className={`btn btn-secondary btn-sm ${copiedFormula ? 'is-done' : ''}`} onClick={(e) => runFormula(onCopyFormula, e.currentTarget)}>
              <Icon name={copiedFormula ? 'check' : 'code'} size={16} className={copiedFormula ? 'tick' : ''} /> {copiedFormula ? 'Copied' : 'Copy formula'}
            </button>
            {onSave && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={onSave}>
                <Icon name="history" size={16} /> Save to history
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="result-idle">
          <span className="result-dash" aria-hidden="true">—</span>
          <p className="result-placeholder"><Icon name={outcome.kind === 'empty' ? 'info' : 'alert'} size={16} /> {placeholder}</p>
          <p className="result-from sr-only">{fromUnit.label}</p>
        </div>
      )}
    </div>
  )
}
