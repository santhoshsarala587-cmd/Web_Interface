import { useId, useRef } from 'react'
import Icon from './Icon.jsx'

/** Numeric text field with label, clear button and an accessible validation message. */
export default function ConverterInput({ label = 'Value', value, onChange, status, message, symbol, inputRef, autoFocus }) {
  const uid = useId()
  const localRef = useRef(null)
  const ref = inputRef || localRef
  const hasError = status === 'invalid' || status === 'negative'
  const showMessage = message && (hasError || status === 'empty' || status === 'incomplete')

  return (
    <div className={`field ${hasError ? 'has-error' : ''}`}>
      <label className="field-label" htmlFor={uid}>{label}</label>
      <div className="value-wrap">
        <input
          id={uid}
          ref={ref}
          className="value-input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter a number"
          aria-invalid={hasError || undefined}
          aria-describedby={showMessage ? `${uid}-msg` : undefined}
        />
        {symbol && <span className="value-symbol" aria-hidden="true">{symbol}</span>}
        {value !== '' && (
          <button type="button" className="icon-btn small value-clear" aria-label="Clear value" onClick={() => { onChange(''); ref.current?.focus() }}>
            <Icon name="x" size={16} />
          </button>
        )}
      </div>
      {showMessage && (
        <p id={`${uid}-msg`} className={`field-message ${hasError ? 'is-error' : 'is-hint'}`} role={hasError ? 'alert' : undefined}>
          <Icon name={hasError ? 'alert' : 'info'} size={15} />
          <span>{message}</span>
        </p>
      )}
    </div>
  )
}
