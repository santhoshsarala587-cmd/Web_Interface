// Input validation for numeric entry. Empty input is never treated as zero.

const NUMBER_RE = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/
// Things a person types on the way to a valid number: "-", ".", "1e", "1e-"
const INCOMPLETE_RE = /^[+-]?\.?$|^[+-]?(\d+\.?\d*|\.\d+)[eE][+-]?$/

export function parseInput(raw, { allowNegative = true } = {}) {
  const s = String(raw ?? '').trim()

  if (s === '') {
    return { status: 'empty', value: null, message: 'Enter a value to convert.' }
  }
  if (INCOMPLETE_RE.test(s)) {
    return { status: 'incomplete', value: null, message: 'Keep typing: this is not a complete number yet.' }
  }
  if (/^[+-]?\d+,\d+$/.test(s) || /^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    return {
      status: 'invalid',
      value: null,
      message: 'Remove commas. Use a dot (.) for decimals, for example 1234.5.',
    }
  }
  if (!NUMBER_RE.test(s)) {
    return {
      status: 'invalid',
      value: null,
      message: 'Enter a number such as 12, -3.5 or 1.2e-3. Letters and symbols are not allowed.',
    }
  }
  const value = Number(s)
  if (!Number.isFinite(value)) {
    return { status: 'invalid', value: null, message: 'That number is too large to convert.' }
  }
  if (!allowNegative && value < 0) {
    return { status: 'negative', value: null, message: 'This quantity cannot be negative.' }
  }
  return { status: 'ok', value, message: '' }
}

/** Radiation weighting factor (wR) must be a positive finite number. */
export function parseWeighting(raw) {
  const p = parseInput(raw, { allowNegative: false })
  if (p.status === 'empty') return { ...p, message: 'Enter a radiation weighting factor (wR).' }
  if (p.status === 'ok' && p.value <= 0) {
    return { status: 'invalid', value: null, message: 'The weighting factor must be greater than zero.' }
  }
  return p
}

/**
 * Validate the static converter data. Used by the test-suite; returns a list of
 * human-readable problems (empty when the data is sound).
 */
export function validateConverterData(converters, categoryGroups) {
  const problems = []
  for (const [key, conv] of Object.entries(converters)) {
    const unitEntries = Object.entries(conv.units || {})
    if (unitEntries.length < 2) problems.push(`${key}: needs at least two units`)
    if (!conv.label) problems.push(`${key}: missing label`)
    if (!conv.units?.[conv.base]) problems.push(`${key}: base unit "${conv.base}" does not exist`)
    const labels = new Set()
    const symbols = new Set()
    for (const [uk, u] of unitEntries) {
      if (!u.label) problems.push(`${key}.${uk}: missing label`)
      if (!u.symbol) problems.push(`${key}.${uk}: missing symbol`)
      if (labels.has(u.label)) problems.push(`${key}.${uk}: duplicate label "${u.label}"`)
      if (symbols.has(u.symbol)) problems.push(`${key}.${uk}: duplicate symbol "${u.symbol}"`)
      labels.add(u.label)
      symbols.add(u.symbol)
      if (conv.special !== 'temperature') {
        if (typeof u.factor !== 'number' || !Number.isFinite(u.factor) || u.factor <= 0) {
          problems.push(`${key}.${uk}: factor must be a positive finite number (got ${u.factor})`)
        }
      }
      if (conv.dimensions && !conv.dimensions[u.dimension]) {
        problems.push(`${key}.${uk}: unknown dimension "${u.dimension}"`)
      }
    }
    if (conv.special !== 'temperature' && conv.units?.[conv.base]?.factor !== 1 && !conv.dimensions) {
      problems.push(`${key}: base unit factor must be 1`)
    }
    for (const d of Object.values(conv.dimensions || {})) {
      if (d.base && conv.units[d.base]?.factor !== 1) problems.push(`${key}: dimension base "${d.base}" must have factor 1`)
    }
    if (conv.defaults) {
      for (const d of conv.defaults) if (!conv.units[d]) problems.push(`${key}: default unit "${d}" does not exist`)
    }
  }
  const seen = new Set()
  for (const g of categoryGroups) {
    for (const k of g.converters) {
      if (!converters[k]) problems.push(`group ${g.key}: unknown converter "${k}"`)
      seen.add(k)
    }
  }
  for (const k of Object.keys(converters)) {
    if (!seen.has(k)) problems.push(`converter "${k}" is not in any category group`)
  }
  return problems
}
