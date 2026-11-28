import { useMemo } from 'react'
import { converters } from '../data/converters.js'
import { ERROR_MESSAGES, convertDetailed, getFormula, getUnitEquation, isCrossDimension } from '../utils/convert.js'
import { formatForCopy, formatNumber } from '../utils/formatResult.js'
import { parseInput, parseWeighting } from '../utils/validation.js'

/**
 * Turns raw form state into a validated conversion outcome plus display strings.
 * outcome.kind: 'ok' | 'empty' | 'incomplete' | 'invalid' | 'negative' | 'needs-weighting' | 'error'
 */
export function useConversion(key, input, from, to, weightingRaw = '') {
  return useMemo(() => {
    const conv = converters[key]
    const parsed = parseInput(input, { allowNegative: conv.negative !== false })
    const cross = isCrossDimension(key, from, to)
    const weighting = cross ? parseWeighting(weightingRaw) : null

    let outcome
    if (parsed.status !== 'ok') {
      outcome = { kind: parsed.status, message: parsed.message }
    } else if (cross && weighting.status !== 'ok') {
      outcome = {
        kind: 'needs-weighting',
        message: weighting.status === 'empty' ? ERROR_MESSAGES['needs-weighting'] : weighting.message,
      }
    } else {
      const r = convertDetailed(key, parsed.value, from, to, cross ? { weighting: weighting.value } : {})
      outcome = r.ok ? { kind: 'ok', value: r.value } : { kind: 'error', message: r.message, code: r.code }
    }

    const fromUnit = conv.units[from]
    const toUnit = conv.units[to]
    const wOpt = cross && weighting.status === 'ok' ? { weighting: weighting.value } : {}
    const ok = outcome.kind === 'ok'
    const display = ok ? formatNumber(outcome.value) : '—'
    const copyValue = ok ? formatForCopy(outcome.value) : ''
    const inputText = parsed.status === 'ok' ? formatNumber(parsed.value, { maxSig: 12 }) : ''
    const equation = ok ? `${inputText} ${fromUnit.symbol} = ${display} ${toUnit.symbol}` : ''
    const formula = getFormula(key, from, to, wOpt)

    return {
      parsed,
      cross,
      weighting,
      weightingValue: cross && weighting.status === 'ok' ? weighting.value : undefined,
      outcome,
      ok,
      display,
      copyValue,
      equation,
      formula,
      unitEquation: getUnitEquation(key, from, to, wOpt),
      fromUnit,
      toUnit,
    }
  }, [key, input, from, to, weightingRaw])
}
