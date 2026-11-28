import { converters } from '../data/converters.js'
import { formatNumber } from './formatResult.js'

// ---------------------------------------------------------------------------
// Temperature (affine conversions, via Celsius)
// ---------------------------------------------------------------------------
const ABSOLUTE_ZERO_C = -273.15

function toCelsius(v, unit) {
  switch (unit) {
    case 'celsius': return v
    case 'fahrenheit': return ((v - 32) * 5) / 9
    case 'kelvin': return v - 273.15
    default: return NaN
  }
}

function fromCelsius(c, unit) {
  switch (unit) {
    case 'celsius': return c
    case 'fahrenheit': return (c * 9) / 5 + 32
    case 'kelvin': return c + 273.15
    default: return NaN
  }
}

const TEMPERATURE_FORMULAS = {
  'celsius>fahrenheit': '°F = °C × 9/5 + 32',
  'fahrenheit>celsius': '°C = (°F − 32) × 5/9',
  'celsius>kelvin': 'K = °C + 273.15',
  'kelvin>celsius': '°C = K − 273.15',
  'fahrenheit>kelvin': 'K = (°F − 32) × 5/9 + 273.15',
  'kelvin>fahrenheit': '°F = (K − 273.15) × 9/5 + 32',
}

// ---------------------------------------------------------------------------
// Results are structured so callers can tell *why* a conversion failed.
// ---------------------------------------------------------------------------
export const ERROR_MESSAGES = {
  'unknown-converter': 'This converter does not exist.',
  'unknown-unit': 'One of the selected units is not available.',
  'invalid-number': 'Enter a valid number.',
  'below-absolute-zero': 'That temperature is below absolute zero (−273.15 °C), which is not physically possible.',
  'out-of-range': 'The result is too large or too small to display accurately.',
  'needs-weighting':
    'Gray (absorbed dose) and sievert (equivalent dose) are different quantities. Enter a radiation weighting factor (wR) to relate them.',
}

const fail = (code) => ({ ok: false, code, message: ERROR_MESSAGES[code] || 'Conversion failed.' })

export function getConverterData(key) {
  return Object.prototype.hasOwnProperty.call(converters, key) ? converters[key] : null
}

/** True when two units measure different physical quantities (e.g. Gy vs Sv). */
export function isCrossDimension(converterKey, fromUnit, toUnit) {
  const conv = getConverterData(converterKey)
  if (!conv?.dimensions) return false
  const a = conv.units[fromUnit]?.dimension
  const b = conv.units[toUnit]?.dimension
  return Boolean(a && b && a !== b)
}

/**
 * Convert `value` (a finite number) between two units of one converter.
 * options.weighting – radiation weighting factor wR, required only for Gy ↔ Sv.
 */
export function convertDetailed(converterKey, value, fromUnit, toUnit, options = {}) {
  const conv = getConverterData(converterKey)
  if (!conv) return fail('unknown-converter')
  if (typeof value !== 'number' || !Number.isFinite(value)) return fail('invalid-number')

  const from = conv.units[fromUnit]
  const to = conv.units[toUnit]
  if (!from || !to) return fail('unknown-unit')

  let result

  if (conv.special === 'temperature') {
    const c = toCelsius(value, fromUnit)
    if (c < ABSOLUTE_ZERO_C - 1e-9) return fail('below-absolute-zero')
    result = fromCelsius(c, toUnit)
  } else if (fromUnit === toUnit) {
    result = value // identity: avoid value × f ÷ f rounding noise
  } else if (isCrossDimension(converterKey, fromUnit, toUnit)) {
    const wR = options.weighting
    if (typeof wR !== 'number' || !Number.isFinite(wR) || wR <= 0) return fail('needs-weighting')
    // Work in the base of the source dimension (Gy or Sv), apply wR, then scale to the target.
    const baseValue = value * from.factor
    const converted = from.dimension === 'absorbed' ? baseValue * wR : baseValue / wR
    result = converted / to.factor
  } else {
    result = (value * from.factor) / to.factor
  }

  if (!Number.isFinite(result)) return fail('out-of-range')
  // Normalise -0 so it never renders as "-0".
  return { ok: true, value: result === 0 ? 0 : result }
}

/** Convenience wrapper: the numeric result, or null when the conversion is not possible. */
export function convert(converterKey, value, fromUnit, toUnit, options) {
  const num = typeof value === 'number' ? value : value === '' || value == null ? NaN : Number(value)
  const r = convertDetailed(converterKey, num, fromUnit, toUnit, options)
  return r.ok ? r.value : null
}

/** Convert one value into every unit of the converter. */
export function convertToAll(converterKey, value, fromUnit, options = {}) {
  const conv = getConverterData(converterKey)
  if (!conv) return []
  return Object.entries(conv.units).map(([unitKey, unit]) => {
    const r = convertDetailed(converterKey, value, fromUnit, unitKey, options)
    return {
      key: unitKey,
      label: unit.label,
      symbol: unit.symbol,
      group: unit.group,
      ok: r.ok,
      value: r.ok ? r.value : null,
      code: r.ok ? null : r.code,
    }
  })
}

/** The multiplier from one unit to another for linear converters, else null. */
export function getRatio(converterKey, fromUnit, toUnit) {
  const conv = getConverterData(converterKey)
  if (!conv || conv.special === 'temperature' || isCrossDimension(converterKey, fromUnit, toUnit)) return null
  const a = conv.units[fromUnit]?.factor
  const b = conv.units[toUnit]?.factor
  if (!a || !b) return null
  return a / b
}

/** A short formula such as "mi = km × 0.6213711922". */
export function getFormula(converterKey, fromUnit, toUnit, options = {}) {
  const conv = getConverterData(converterKey)
  if (!conv) return ''
  const from = conv.units[fromUnit]
  const to = conv.units[toUnit]
  if (!from || !to) return ''
  if (fromUnit === toUnit) return `${to.symbol} = ${from.symbol}`

  if (conv.special === 'temperature') return TEMPERATURE_FORMULAS[`${fromUnit}>${toUnit}`] || ''

  if (isCrossDimension(converterKey, fromUnit, toUnit)) {
    const w = options.weighting
    const wText = typeof w === 'number' && Number.isFinite(w) ? ` (wR = ${formatNumber(w, { group: false })})` : ' (wR = radiation weighting factor)'
    return from.dimension === 'absorbed'
      ? `${to.symbol} = ${from.symbol} × wR${wText}, scaled to ${to.symbol}`
      : `${to.symbol} = ${from.symbol} ÷ wR${wText}, scaled to ${to.symbol}`
  }
  const ratio = getRatio(converterKey, fromUnit, toUnit)
  return `${to.symbol} = ${from.symbol} × ${formatNumber(ratio, { group: false })}`
}

/** "1 mi = 1,609.344 m" – the unit-to-unit relationship (when it exists). */
export function getUnitEquation(converterKey, fromUnit, toUnit, options = {}) {
  const conv = getConverterData(converterKey)
  if (!conv) return ''
  const r = convertDetailed(converterKey, 1, fromUnit, toUnit, options)
  if (!r.ok) return ''
  return `1 ${conv.units[fromUnit].symbol} = ${formatNumber(r.value)} ${conv.units[toUnit].symbol}`
}

/** Units ordered for selectors: grouped (when groups exist), then smallest → largest. */
export function getSortedUnits(converterKey) {
  const conv = getConverterData(converterKey)
  if (!conv) return []
  const entries = Object.entries(conv.units).map(([key, u], index) => ({ key, index, ...u }))
  if (conv.special === 'temperature') return entries
  const groupOrder = []
  for (const e of entries) if (e.group && !groupOrder.includes(e.group)) groupOrder.push(e.group)
  return entries.sort((a, b) => {
    const ga = groupOrder.indexOf(a.group)
    const gb = groupOrder.indexOf(b.group)
    if (ga !== gb) return ga - gb
    return a.factor - b.factor || a.index - b.index
  })
}

/** Default [from, to] unit keys for a converter. */
export function getDefaultUnits(converterKey) {
  const conv = getConverterData(converterKey)
  if (!conv) return [undefined, undefined]
  const keys = Object.keys(conv.units)
  const [a, b] = conv.defaults || []
  return [conv.units[a] ? a : keys[0], conv.units[b] ? b : keys[1]]
}
