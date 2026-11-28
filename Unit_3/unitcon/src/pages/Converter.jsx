import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useLocation, Link, Navigate } from 'react-router-dom'
import { converters, getConverter, getGroupsForConverter } from '../data/converters.js'
import { getDefaultUnits, getSortedUnits } from '../utils/convert.js'
import { copyText } from '../utils/clipboard.js'
import { isModalOpen, isTypingTarget } from '../utils/dom.js'
import { parseInput } from '../utils/validation.js'
import { useConversion } from '../hooks/useConversion.js'
import { useConverterHistory, useRecordConversion } from '../hooks/useConverterHistory.js'
import { useDebounce } from '../hooks/useDebounce.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useUI } from '../context/UIContext.jsx'
import ConverterInput from '../components/ConverterInput.jsx'
import UnitSelector from '../components/UnitSelector.jsx'
import ResultCard from '../components/ResultCard.jsx'
import QuickConversions from '../components/QuickConversions.jsx'
import ConversionTable from '../components/ConversionTable.jsx'
import ConverterCard from '../components/ConverterCard.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import History from '../components/History.jsx'
import Icon from '../components/Icon.jsx'
import { burstFromElement } from '../utils/burst.js'

// The route component only resolves the converter. The view is keyed by route + navigation,
// so moving between converters (or repeating a history item) always starts from fresh state
// instead of inheriting the previous converter's units and input.
export default function Converter() {
  const { key } = useParams()
  const location = useLocation()
  const conv = getConverter(key)
  if (!conv) return <Navigate to="/all-units" replace />
  return <ConverterView key={`${key}:${location.key}`} converterKey={key} search={location.search} />
}

function readInitialState(converterKey, search) {
  const conv = converters[converterKey]
  const params = new URLSearchParams(search)
  const [defFrom, defTo] = getDefaultUnits(converterKey)
  const from = conv.units[params.get('from')] ? params.get('from') : defFrom
  const to = conv.units[params.get('to')] ? params.get('to') : defTo
  const v = params.get('v')
  const input = v !== null && parseInput(v, { allowNegative: conv.negative !== false }).status === 'ok' ? v : '1'
  const w = params.get('w')
  const weighting = w !== null && parseInput(w, { allowNegative: false }).status === 'ok' ? w : '1'
  return { from, to, input, weighting }
}

function ConverterView({ converterKey, search }) {
  const conv = converters[converterKey]
  const initial = useMemo(() => readInitialState(converterKey, search), [converterKey, search])
  const [from, setFrom] = useState(initial.from)
  const [to, setTo] = useState(initial.to)
  const [input, setInput] = useState(initial.input)
  const [weighting, setWeighting] = useState(initial.weighting)
  const [turns, setTurns] = useState(0)
  const inputRef = useRef(null)
  const { toast } = useUI()
  const { addRecent, addHistory } = useConverterHistory()

  usePageTitle(`${conv.label} Converter`)
  useEffect(() => addRecent(converterKey), [converterKey, addRecent])

  const units = useMemo(() => getSortedUnits(converterKey), [converterKey])
  const c = useConversion(converterKey, input, from, to, weighting)
  const groups = getGroupsForConverter(converterKey)

  useRecordConversion(
    c.ok
      ? { converterKey, input: input.trim(), from, to, result: c.copyValue, weighting: c.cross ? weighting : undefined }
      : null,
  )

  function swapUnits() {
    setFrom(to)
    setTo(from)
    setTurns((n) => n + 1)
  }

  function reset() {
    const [a, b] = getDefaultUnits(converterKey)
    setFrom(a)
    setTo(b)
    setInput('1')
    setWeighting('1')
    setTurns(0)
    inputRef.current?.focus()
  }

  function saveToHistory() {
    if (!c.ok) return
    addHistory({ converterKey, input: input.trim(), from, to, result: c.copyValue, weighting: c.cross ? weighting : undefined })
    toast('Saved to history')
  }

  async function copy(text, label) {
    const ok = await copyText(text)
    toast(ok ? `${label} copied` : 'Copy is not available in this browser', { tone: ok ? 'success' : 'error' })
    return ok
  }

  // "S" swaps units – never while typing or while a dialog is open.
  const swapRef = useRef(swapUnits)
  swapRef.current = swapUnits
  useEffect(() => {
    function onKey(e) {
      if (e.key.toLowerCase() !== 's' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      if (isTypingTarget(e.target) || isModalOpen()) return
      e.preventDefault()
      swapRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Screen readers hear the result after a short pause, not on every keystroke.
  const announcement = c.ok ? `${input.trim()} ${c.fromUnit.label} equals ${c.display} ${c.toUnit.label}` : c.outcome.message || ''
  const announced = useDebounce(announcement, 500)

  const related = useMemo(() => {
    const out = []
    for (const g of groups) for (const k of g.converters) if (k !== converterKey && !out.includes(k)) out.push(k)
    return out.slice(0, 3)
  }, [groups, converterKey])

  return (
    <div className="page-wrap">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><Icon name="chevron-right" size={14} />
        <Link to="/all-units">All Converters</Link><Icon name="chevron-right" size={14} />
        {groups[0] && <><Link to={`/category/${groups[0].key}`}>{groups[0].name}</Link><Icon name="chevron-right" size={14} /></>}
        <span aria-current="page">{conv.label}</span>
      </nav>

      <header className="converter-head">
        <span className="converter-icon"><Icon name={conv.iconName} size={28} /></span>
        <div className="converter-head-text">
          <h1>{conv.label} Converter</h1>
          <p>{conv.description}</p>
          <div className="chips">
            {groups.map((g) => <Link key={g.key} className="chip chip-link" to={`/category/${g.key}`}>{g.name}</Link>)}
            <span className="chip">{Object.keys(conv.units).length} units</span>
          </div>
        </div>
        <FavoriteButton converterKey={converterKey} withLabel />
      </header>

      <div className="converter-layout">
        <section className="card input-card" aria-labelledby="convert-title">
          <div className="card-head">
            <h2 id="convert-title">Convert</h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
              <Icon name="reset" size={15} /> Reset
            </button>
          </div>

          <ConverterInput
            label="Value"
            value={input}
            onChange={setInput}
            status={c.parsed.status}
            message={c.parsed.message}
            symbol={c.parsed.status === 'ok' ? c.fromUnit.symbol : undefined}
            inputRef={inputRef}
          />

          <div className="unit-pair">
            <UnitSelector label="From" units={units} value={from} onChange={setFrom} />
            <button type="button" className="swap-btn" onClick={(e) => { swapUnits(); burstFromElement(e.currentTarget, { count: 10, spread: 56, colors: ['var(--cyan)', 'var(--accent)'] }) }} aria-label="Swap units" title="Swap units (S)">
              <span className="swap-icon" style={{ transform: `rotate(${turns * 180}deg)` }}><Icon name="swap" size={20} /></span>
            </button>
            <UnitSelector label="To" units={units} value={to} onChange={setTo} />
          </div>

          {c.cross && (
            <div className="callout callout-warn" role="note">
              <Icon name="alert" size={18} />
              <div>
                <p><strong>Absorbed dose and equivalent dose are different quantities.</strong></p>
                <p>Gray (Gy) and sievert (Sv) cannot be converted directly. Enter the radiation weighting factor (wR) for the radiation type, for example 1 for photons and electrons, 2 for protons, 20 for alpha particles. Neutron values depend on energy.</p>
                <ConverterInput label="Radiation weighting factor (wR)" value={weighting} onChange={setWeighting} status={c.weighting.status} message={c.weighting.message} />
              </div>
            </div>
          )}

          <p className="kbd-hint">
            Tip: press <kbd>S</kbd> to swap units, <kbd>/</kbd> to search, <kbd>?</kbd> for all shortcuts.
          </p>
        </section>

        <div className="results-col">
          <ResultCard
            conversion={c}
            onCopyResult={() => copy(c.copyValue, 'Result')}
            onCopyFormula={() => copy(`${c.equation} (${c.formula})`, 'Formula')}
            onSave={saveToHistory}
          />
          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announced}</div>

          <QuickConversions converterKey={converterKey} from={from} to={to} weighting={c.weightingValue} onPick={setInput} />

          <History converterKey={converterKey} limit={6} title="History" showAllLink />

          <ConversionTable
            converterKey={converterKey}
            value={c.parsed.status === 'ok' ? c.parsed.value : null}
            from={from}
            to={to}
            weighting={c.weightingValue}
            onCopy={copy}
          />
        </div>
      </div>

      {conv.note && (
        <div className="callout" role="note">
          <Icon name="info" size={18} />
          <div>
            <p><strong>Good to know</strong></p>
            <p>{conv.note}</p>
          </div>
        </div>
      )}

      {related.length > 0 && (
        <section className="related" aria-labelledby="related-title">
          <h2 id="related-title">Related converters</h2>
          <div className="conv-grid">
            {related.map((k, i) => <ConverterCard key={k} converterKey={k} index={i} />)}
          </div>
        </section>
      )}
    </div>
  )
}
