// Number formatting for results. Display strings may be grouped (1,609.344);
// copy strings never are, so they paste cleanly into spreadsheets and code.

const SCI_HIGH = 1e12
const SCI_LOW = 1e-6

const formatters = new Map()
function getFormatter(maxSig, group) {
  const k = `${maxSig}|${group}`
  let f = formatters.get(k)
  if (!f) {
    f = new Intl.NumberFormat('en-US', { maximumSignificantDigits: maxSig, useGrouping: group })
    formatters.set(k, f)
  }
  return f
}

/** "1.5e12"-style scientific notation with trailing zeros trimmed. */
export function toScientific(n, maxSig = 10) {
  const [mant, exp] = n.toExponential(Math.max(0, maxSig - 1)).split('e')
  const trimmed = mant.includes('.') ? mant.replace(/0+$/, '').replace(/\.$/, '') : mant
  return `${trimmed}e${Number(exp)}`
}

export function formatNumber(n, { maxSig = 10, group = true } = {}) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '—'
  if (n === 0) return '0'
  const abs = Math.abs(n)
  if (abs >= SCI_HIGH || abs < SCI_LOW) return toScientific(n, maxSig)
  return getFormatter(maxSig, group).format(n)
}

/** Plain string suitable for copying. */
export function formatForCopy(n, maxSig = 10) {
  return formatNumber(n, { maxSig, group: false })
}

/** Split "1.5e12" into { mantissa: '1.5', exponent: 12 } (or null when not scientific). */
export function splitScientific(str) {
  const m = /^(-?[\d.]+)e(-?\d+)$/.exec(str)
  return m ? { mantissa: m[1], exponent: Number(m[2]) } : null
}

/** Format a user-entered numeric string for display in equations/tables. */
export function formatInputForDisplay(value) {
  return formatNumber(value, { maxSig: 12 })
}

// Kept for backwards compatibility with the original API.
export const formatResult = (n) => formatNumber(n)
