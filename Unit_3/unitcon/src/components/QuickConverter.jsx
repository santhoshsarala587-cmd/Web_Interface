import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { categoryGroups, converters } from '../data/converters.js'
import { getDefaultUnits, getSortedUnits } from '../utils/convert.js'
import { copyText } from '../utils/clipboard.js'
import { useConversion } from '../hooks/useConversion.js'
import { useRecordConversion } from '../hooks/useConverterHistory.js'
import { useUI } from '../context/UIContext.jsx'
import ConverterInput from './ConverterInput.jsx'
import UnitSelector from './UnitSelector.jsx'
import NumberDisplay from './NumberDisplay.jsx'
import { burstFromElement } from '../utils/burst.js'
import Icon from './Icon.jsx'

// Unique converters grouped by the first category that lists them.
function buildOptionGroups() {
  const seen = new Set()
  return categoryGroups
    .map((g) => ({
      key: g.key,
      name: g.name,
      keys: g.converters.filter((k) => !seen.has(k) && seen.add(k)),
    }))
    .filter((g) => g.keys.length)
}

export default function QuickConverter({ initialKey = 'length' }) {
  const [key, setKey] = useState(initialKey)
  const [from, setFrom] = useState(() => getDefaultUnits(initialKey)[0])
  const [to, setTo] = useState(() => getDefaultUnits(initialKey)[1])
  const [input, setInput] = useState('1')
  const [weighting, setWeighting] = useState('1')
  const [turns, setTurns] = useState(0)
  const { toast } = useUI()
  const uid = useId()

  const optionGroups = useMemo(buildOptionGroups, [])
  const units = useMemo(() => getSortedUnits(key), [key])
  const c = useConversion(key, input, from, to, weighting)

  useRecordConversion(
    c.ok
      ? { converterKey: key, input: input.trim(), from, to, result: c.copyValue, weighting: c.cross ? weighting : undefined }
      : null,
  )

  function changeConverter(next) {
    const [a, b] = getDefaultUnits(next)
    setKey(next)
    setFrom(a)
    setTo(b)
  }

  function swap() {
    setFrom(to)
    setTo(from)
    setTurns((n) => n + 1)
  }

  async function copy() {
    if (!c.ok) return
    const ok = await copyText(c.copyValue)
    toast(ok ? 'Result copied' : 'Copy is not available in this browser', { tone: ok ? 'success' : 'error' })
  }

  const params = new URLSearchParams({ from, to })
  if (c.parsed.status === 'ok') params.set('v', input.trim())
  if (c.cross) params.set('w', weighting)

  return (
    <div className="quick-converter glass" role="group" aria-label="Quick converter">
      <div className="qc-head">
        <h2>Quick converter</h2>
        <Link to={`/convert/${key}?${params}`} className="qc-open">Open full converter</Link>
      </div>

      <div className="field">
        <label className="field-label" htmlFor={`${uid}-cat`}>Category</label>
        <div className="select-wrap">
          <select id={`${uid}-cat`} className="select" value={key} onChange={(e) => changeConverter(e.target.value)}>
            {optionGroups.map((g) => (
              <optgroup key={g.key} label={g.name}>
                {g.keys.map((k) => <option key={k} value={k}>{converters[k].label}</option>)}
              </optgroup>
            ))}
          </select>
          <Icon name="chevron-down" size={18} />
        </div>
      </div>

      <ConverterInput label="Value" value={input} onChange={setInput} status={c.parsed.status} message={c.parsed.message} />

      <div className="qc-units">
        <UnitSelector key={`${key}-from`} label="From" units={units} value={from} onChange={setFrom} />
        <button type="button" className="swap-btn" onClick={(e) => { swap(); burstFromElement(e.currentTarget, { count: 10, spread: 56, colors: ['var(--cyan)', 'var(--accent)'] }) }} aria-label="Swap units" title="Swap units">
          <span className="swap-icon" style={{ transform: `rotate(${turns * 180}deg)` }}><Icon name="swap" size={20} /></span>
        </button>
        <UnitSelector key={`${key}-to`} label="To" units={units} value={to} onChange={setTo} />
      </div>

      {c.cross && (
        <div className="field">
          <ConverterInput label="Radiation weighting factor (wR)" value={weighting} onChange={setWeighting} status={c.weighting.status} message={c.weighting.message} />
        </div>
      )}

      <div className={`qc-result ${c.ok ? '' : 'is-idle'}`}>
        <div className="ruler" aria-hidden="true" />
        {c.ok ? (
          <>
            <p className="qc-equation">{c.parsed.status === 'ok' ? `${input.trim()} ${c.fromUnit.symbol} =` : ''}</p>
            <p className="qc-value">
              <span key={c.display} className="result-value"><NumberDisplay text={c.display} /></span>
              <span className="qc-symbol">{c.toUnit.symbol}</span>
            </p>
            <p className="qc-unit">{c.toUnit.label}</p>
          </>
        ) : (
          <p className="qc-placeholder"><Icon name={c.outcome.kind === 'empty' ? 'info' : 'alert'} size={16} /> {c.outcome.kind === 'empty' ? 'Enter a value to see the result' : c.outcome.message}</p>
        )}
        <button type="button" className="btn btn-primary btn-sm qc-copy" onClick={copy} disabled={!c.ok}>
          <Icon name="copy" size={16} /> Copy result
        </button>
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {c.ok ? `${input.trim()} ${c.fromUnit.label} equals ${c.display} ${c.toUnit.label}` : ''}
      </div>
    </div>
  )
}
