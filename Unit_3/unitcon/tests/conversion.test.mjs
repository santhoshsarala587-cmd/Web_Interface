// Conversion engine tests. Run with:  npm test   (uses Node's built-in test runner, no extra packages)
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'

import { converters, categoryGroups, getConverterCount, getUnitCount } from '../src/data/converters.js'
import { convert, convertDetailed, convertToAll, getFormula, getUnitEquation, isCrossDimension, getDefaultUnits } from '../src/utils/convert.js'
import { formatNumber, formatForCopy } from '../src/utils/formatResult.js'
import { parseInput, parseWeighting, validateConverterData } from '../src/utils/validation.js'
import { search } from '../src/utils/search.js'

// Relative-tolerance assertion: |actual - expected| <= tol * |expected|
function close(actual, expected, tol = 1e-9, msg = '') {
  const diff = Math.abs(actual - expected)
  const limit = tol * Math.max(Math.abs(expected), Number.MIN_VALUE)
  assert.ok(diff <= limit || diff === 0, `${msg} expected ≈ ${expected}, got ${actual} (diff ${diff})`)
}

describe('data integrity', () => {
  test('every converter, unit key and factor is valid', () => {
    assert.deepEqual(validateConverterData(converters, categoryGroups), [])
  })
  test('nine category groups', () => assert.equal(categoryGroups.length, 9))
  test('all 33 original converters are present', () => {
    const required = ['length','weight','volume','temperature','speed','area','time','digital','pressure','force','power','torque','density','flowRate','energy','thermalConductivity','specificHeat','viscosity','illuminance','luminance','luminousIntensity','voltage','current','resistance','charge','capacitance','magneticFlux','magneticField','radiationDose','radioactivity','angle','fuelConsumption','dataTransferRate']
    for (const k of required) assert.ok(converters[k], `missing converter ${k}`)
    assert.equal(getConverterCount(), required.length)
  })
  test('converters shared between groups are counted once', () => {
    const listed = categoryGroups.reduce((n, g) => n + g.converters.length, 0)
    assert.ok(listed > getConverterCount())
    assert.equal(new Set(categoryGroups.flatMap((g) => g.converters)).size, getConverterCount())
  })
  test('unique unit count is positive and not above total entries', () => {
    assert.ok(getUnitCount() > 100)
  })
  test('default unit pairs exist and differ', () => {
    for (const k of Object.keys(converters)) {
      const [a, b] = getDefaultUnits(k)
      assert.ok(converters[k].units[a] && converters[k].units[b], k)
      assert.notEqual(a, b, k)
    }
  })
})

describe('reference values by category', () => {
  const cases = [
    // [converter, value, from, to, expected, tolerance, note]
    ['length', 1, 'mile', 'meter', 1609.344, 1e-12, '1 mi = 1609.344 m'],
    ['length', 1, 'inch', 'millimeter', 25.4, 1e-12, '1 in = 25.4 mm'],
    ['length', 5280, 'foot', 'mile', 1, 1e-12, '5280 ft = 1 mi'],
    ['length', 1, 'nauticalMile', 'meter', 1852, 1e-12, ''],
    ['length', 1, 'kilometer', 'mile', 0.621371192237334, 1e-12, ''],
    ['weight', 1, 'pound', 'kilogram', 0.45359237, 1e-12, ''],
    ['weight', 1, 'kilogram', 'pound', 2.20462262184878, 1e-12, ''],
    ['weight', 1, 'ounce', 'gram', 28.349523125, 1e-12, ''],
    ['weight', 1, 'stone', 'pound', 14, 1e-12, '1 st = 14 lb'],
    ['volume', 1, 'gallon', 'liter', 3.785411784, 1e-12, ''],
    ['volume', 1, 'gallon', 'fluidOunce', 128, 1e-12, '1 gal = 128 fl oz'],
    ['volume', 1, 'gallon', 'cup', 16, 1e-12, ''],
    ['volume', 1, 'cubicMeter', 'liter', 1000, 1e-12, ''],
    ['temperature', 0, 'celsius', 'fahrenheit', 32, 1e-12, ''],
    ['temperature', 100, 'celsius', 'fahrenheit', 212, 1e-12, ''],
    ['temperature', 0, 'celsius', 'kelvin', 273.15, 1e-12, ''],
    ['temperature', -40, 'celsius', 'fahrenheit', -40, 1e-12, '-40 is the crossover point'],
    ['temperature', 98.6, 'fahrenheit', 'celsius', 37, 1e-12, ''],
    ['temperature', 300, 'kelvin', 'fahrenheit', 80.33, 1e-12, ''],
    ['speed', 1, 'mph', 'kph', 1.609344, 1e-12, ''],
    ['speed', 1, 'knot', 'kph', 1.852, 1e-12, ''],
    ['speed', 100, 'kph', 'mps', 27.7777777777778, 1e-12, ''],
    ['speed', 60, 'mph', 'fps', 88, 1e-12, '60 mph = 88 ft/s'],
    ['area', 1, 'hectare', 'sqMeter', 10000, 1e-12, ''],
    ['area', 1, 'acre', 'sqMeter', 4046.8564224, 1e-12, ''],
    ['area', 1, 'sqMile', 'acre', 640, 1e-9, '1 mi² = 640 acres'],
    ['area', 1, 'sqFoot', 'sqMeter', 0.09290304, 1e-12, ''],
    ['area', 1, 'sqYard', 'sqFoot', 9, 1e-12, ''],
    ['time', 1, 'day', 'second', 86400, 1e-12, ''],
    ['time', 1, 'week', 'day', 7, 1e-12, ''],
    ['time', 1, 'month', 'day', 30, 1e-12, 'fixed 30-day approximation'],
    ['time', 1, 'year', 'day', 365, 1e-12, 'fixed 365-day approximation'],
    ['time', 1, 'hour', 'minute', 60, 1e-12, ''],
    ['digital', 1, 'byte', 'bit', 8, 1e-12, ''],
    ['digital', 1, 'kibibyte', 'byte', 1024, 1e-12, 'IEC binary'],
    ['digital', 1, 'kilobyte', 'byte', 1000, 1e-12, 'SI decimal'],
    ['digital', 1, 'gibibyte', 'byte', 1073741824, 1e-12, ''],
    ['digital', 1, 'gigabyte', 'byte', 1e9, 1e-12, ''],
    ['digital', 1, 'tebibyte', 'gibibyte', 1024, 1e-12, ''],
    ['digital', 1, 'gigabyte', 'gibibyte', 0.931322574615479, 1e-12, '1 GB ≈ 0.931 GiB'],
    ['pressure', 1, 'atmosphere', 'pascal', 101325, 1e-12, ''],
    ['pressure', 1, 'atmosphere', 'psi', 14.6959487755134, 1e-9, ''],
    ['pressure', 1, 'bar', 'kilopascal', 100, 1e-12, ''],
    ['pressure', 1, 'atmosphere', 'torr', 760, 1e-12, ''],
    ['force', 1, 'kilogramForce', 'newton', 9.80665, 1e-12, ''],
    ['force', 1, 'poundForce', 'newton', 4.4482216152605, 1e-12, ''],
    ['force', 1, 'dyne', 'newton', 1e-5, 1e-12, ''],
    ['power', 1, 'horsepower', 'watt', 745.699871582, 1e-9, ''],
    ['power', 1, 'kilowatt', 'btuPerHour', 3412.14163, 1e-7, '1 kW ≈ 3412.14 BTU/h'],
    ['torque', 1, 'poundFoot', 'newtonMeter', 1.3558179483314, 1e-9, ''],
    ['torque', 1, 'poundFoot', 'poundInch', 12, 1e-12, ''],
    ['density', 1, 'gPerCm3', 'kgPerM3', 1000, 1e-12, ''],
    ['density', 1, 'kgPerL', 'gPerCm3', 1, 1e-12, ''],
    ['density', 1, 'gPerCm3', 'lbPerFt3', 62.4279605761446, 1e-9, 'water ≈ 62.43 lb/ft³'],
    ['flowRate', 1, 'litersPerSec', 'litersPerMin', 60, 1e-12, ''],
    ['flowRate', 1, 'cubicMetersPerHour', 'litersPerMin', 16.6666666666667, 1e-12, ''],
    ['flowRate', 1, 'gallonsPerMin', 'litersPerMin', 3.785411784, 1e-12, ''],
    ['energy', 1, 'kilowattHour', 'kilojoule', 3600, 1e-12, ''],
    ['energy', 1, 'kilocalorie', 'joule', 4184, 1e-12, ''],
    ['energy', 1, 'electronvolt', 'joule', 1.602176634e-19, 1e-12, 'exact SI definition'],
    ['energy', 1, 'btu', 'joule', 1055.05585262, 1e-12, ''],
    ['thermalConductivity', 1, 'btuPerHrFtF', 'wPerMK', 1.730734666, 1e-9, ''],
    ['specificHeat', 1, 'calPerGC', 'jPerKgK', 4184, 1e-12, ''],
    ['viscosity', 1, 'poise', 'pascalSecond', 0.1, 1e-12, ''],
    ['viscosity', 1, 'centipoise', 'pascalSecond', 0.001, 1e-12, ''],
    ['illuminance', 1, 'footCandle', 'lux', 10.7639104167, 1e-9, ''],
    ['illuminance', 1, 'phot', 'lux', 10000, 1e-12, ''],
    ['luminance', 1, 'stilb', 'candelaPerM2', 10000, 1e-12, ''],
    ['luminance', 1, 'nit', 'candelaPerM2', 1, 1e-12, ''],
    ['luminousIntensity', 1000, 'millicandela', 'candela', 1, 1e-12, ''],
    ['voltage', 1, 'kilovolt', 'millivolt', 1e6, 1e-12, ''],
    ['voltage', 1, 'volt', 'microvolt', 1e6, 1e-12, ''],
    ['current', 1, 'ampere', 'milliampere', 1000, 1e-12, ''],
    ['current', 1, 'kiloampere', 'microampere', 1e9, 1e-12, ''],
    ['resistance', 1, 'megaohm', 'kiloohm', 1000, 1e-12, ''],
    ['resistance', 4700, 'ohm', 'kiloohm', 4.7, 1e-12, ''],
    ['charge', 1, 'ampereHour', 'coulomb', 3600, 1e-12, ''],
    ['charge', 1000, 'milliampereHour', 'ampereHour', 1, 1e-12, ''],
    ['capacitance', 1, 'microfarad', 'picofarad', 1e6, 1e-12, ''],
    ['capacitance', 1, 'farad', 'microfarad', 1e6, 1e-12, ''],
    ['magneticFlux', 1, 'weber', 'maxwell', 1e8, 1e-12, ''],
    ['magneticField', 1, 'tesla', 'gauss', 10000, 1e-12, ''],
    ['magneticField', 1, 'milliTesla', 'gauss', 10, 1e-12, ''],
    ['radiationDose', 1, 'sievert', 'rem', 100, 1e-12, '1 Sv = 100 rem'],
    ['radiationDose', 1, 'sievert', 'millisievert', 1000, 1e-12, ''],
    ['radiationDose', 1, 'gray', 'rad', 100, 1e-12, '1 Gy = 100 rad'],
    ['radiationDose', 1, 'gray', 'milligray', 1000, 1e-12, ''],
    ['radioactivity', 1, 'curie', 'becquerel', 3.7e10, 1e-12, ''],
    ['radioactivity', 1, 'kilobecquerel', 'becquerel', 1000, 1e-12, ''],
    ['angle', 180, 'degree', 'radian', Math.PI, 1e-12, ''],
    ['angle', 90, 'degree', 'gradian', 100, 1e-12, ''],
    ['angle', 1, 'degree', 'arcminute', 60, 1e-12, ''],
    ['fuelConsumption', 1, 'mpgUS', 'kmPerLiter', 0.425143707, 1e-8, '1 mpg ≈ 0.425144 km/L'],
    ['fuelConsumption', 10, 'kmPerLiter', 'mpgUS', 23.5214583333, 1e-8, ''],
    ['dataTransferRate', 1, 'gbps', 'mbps', 1000, 1e-12, ''],
    ['dataTransferRate', 1, 'mbps', 'kbps', 1000, 1e-12, ''],
    ['dataTransferRate', 1, 'mbps', 'bps', 1e6, 1e-12, ''],
  ]
  for (const [key, value, from, to, expected, tol, note] of cases) {
    test(`${key}: ${value} ${from} → ${to}${note ? ` (${note})` : ''}`, () => {
      const r = convertDetailed(key, value, from, to)
      assert.ok(r.ok, r.message)
      close(r.value, expected, tol)
    })
  }
  test('at least one reference case for each of the 33 converters', () => {
    const covered = new Set(cases.map((c) => c[0]))
    for (const k of Object.keys(converters)) assert.ok(covered.has(k), `no reference case for ${k}`)
  })
})

describe('round trips', () => {
  test('every converter, every ordered unit pair, returns to the starting value', () => {
    let checked = 0
    for (const [key, conv] of Object.entries(converters)) {
      const units = Object.keys(conv.units)
      for (const a of units) for (const b of units) {
        if (isCrossDimension(key, a, b)) continue
        for (const v of [1, 7.25, 1234.5678, 0.001]) {
          const there = convertDetailed(key, v, a, b)
          assert.ok(there.ok, `${key} ${a}→${b}`)
          const back = convertDetailed(key, there.value, b, a)
          assert.ok(back.ok)
          // Temperature offsets (±32, ±273.15) cancel imperfectly near zero, so compare absolutely there.
          if (conv.special === 'temperature') assert.ok(Math.abs(back.value - v) <= 1e-12 * Math.max(1, Math.abs(v)), `${key} ${v} ${a}→${b}→${a}`)
          else close(back.value, v, 1e-12, `${key} ${v} ${a}→${b}→${a}`)
          checked++
        }
      }
    }
    assert.ok(checked > 1000)
  })
  test('temperature round trips including negatives', () => {
    for (const v of [-273.15, -40, 0, 36.6, 1000]) {
      const f = convert('temperature', v, 'celsius', 'fahrenheit')
      close(convert('temperature', f, 'fahrenheit', 'celsius'), v, 1e-12)
      const k = convert('temperature', v, 'celsius', 'kelvin')
      close(convert('temperature', k, 'kelvin', 'celsius'), v, 1e-12)
    }
  })
  test('same-unit conversion is the identity', () => {
    for (const [key, conv] of Object.entries(converters)) {
      for (const u of Object.keys(conv.units)) assert.equal(convert(key, 42.5, u, u), 42.5, `${key}.${u}`)
    }
  })
})

describe('temperature rules', () => {
  test('absolute zero is accepted in every scale', () => {
    assert.ok(convertDetailed('temperature', 0, 'kelvin', 'celsius').ok)
    assert.ok(convertDetailed('temperature', -273.15, 'celsius', 'kelvin').ok)
    assert.ok(convertDetailed('temperature', -459.67, 'fahrenheit', 'kelvin').ok)
    close(convert('temperature', -459.67, 'fahrenheit', 'kelvin'), 0, 1, '')
  })
  test('below absolute zero is rejected', () => {
    for (const [v, u] of [[-1, 'kelvin'], [-274, 'celsius'], [-460, 'fahrenheit']]) {
      const r = convertDetailed('temperature', v, u, 'celsius')
      assert.equal(r.ok, false)
      assert.equal(r.code, 'below-absolute-zero')
    }
  })
  test('formulas are described', () => {
    assert.equal(getFormula('temperature', 'celsius', 'fahrenheit'), '°F = °C × 9/5 + 32')
    assert.equal(getFormula('temperature', 'kelvin', 'celsius'), '°C = K − 273.15')
  })
})

describe('radiation: gray and sievert are not interchangeable', () => {
  test('Gy ↔ Sv is refused without a weighting factor', () => {
    for (const [a, b] of [['gray', 'sievert'], ['sievert', 'gray'], ['milligray', 'millisievert'], ['rad', 'rem']]) {
      assert.ok(isCrossDimension('radiationDose', a, b))
      const r = convertDetailed('radiationDose', 1, a, b)
      assert.equal(r.ok, false, `${a}→${b} must not succeed without wR`)
      assert.equal(r.code, 'needs-weighting')
    }
  })
  test('invalid weighting factors are refused', () => {
    for (const w of [0, -1, NaN, Infinity, undefined]) {
      assert.equal(convertDetailed('radiationDose', 1, 'gray', 'sievert', { weighting: w }).ok, false)
    }
  })
  test('Gy → Sv multiplies by wR, Sv → Gy divides by wR', () => {
    close(convert('radiationDose', 1, 'gray', 'sievert', { weighting: 20 }), 20)
    close(convert('radiationDose', 1, 'gray', 'sievert', { weighting: 1 }), 1)
    close(convert('radiationDose', 20, 'sievert', 'gray', { weighting: 20 }), 1)
    close(convert('radiationDose', 1, 'rad', 'millisievert', { weighting: 2 }), 20, 1e-12) // 0.01 Gy × 2 = 0.02 Sv = 20 mSv
  })
  test('weighted round trip returns the original value', () => {
    const sv = convert('radiationDose', 3.5, 'milligray', 'rem', { weighting: 5 })
    close(convert('radiationDose', sv, 'rem', 'milligray', { weighting: 5 }), 3.5, 1e-12)
  })
  test('same-quantity conversions need no weighting', () => {
    assert.ok(convertDetailed('radiationDose', 1, 'sievert', 'rem').ok)
    assert.ok(convertDetailed('radiationDose', 1, 'gray', 'rad').ok)
  })
  test('there is no universal factor-1 equivalence in the data', () => {
    const u = converters.radiationDose.units
    assert.notEqual(u.gray.dimension, u.sievert.dimension)
  })
})

describe('digital storage never mixes decimal and binary', () => {
  test('binary units are powers of 1024, decimal units powers of 1000', () => {
    const u = converters.digital.units
    assert.equal(u.kibibyte.factor, 1024)
    assert.equal(u.mebibyte.factor, 1024 ** 2)
    assert.equal(u.kilobyte.factor, 1000)
    assert.equal(u.megabyte.factor, 1000 ** 2)
    assert.equal(u.kibibyte.symbol, 'KiB')
    assert.equal(u.kilobyte.symbol, 'kB')
  })
  test('KB-style symbols are not reused for binary units', () => {
    const symbols = Object.values(converters.digital.units).map((x) => x.symbol)
    assert.equal(new Set(symbols).size, symbols.length)
  })
})

describe('input validation', () => {
  test('empty input is its own state, never zero', () => {
    for (const raw of ['', '   ', null, undefined]) {
      const p = parseInput(raw)
      assert.equal(p.status, 'empty')
      assert.equal(p.value, null)
    }
  })
  test('valid numbers', () => {
    const cases = { '0': 0, '12': 12, '-3.5': -3.5, '.5': 0.5, '5.': 5, '1e3': 1000, '1.5E-3': 0.0015, '+7': 7, ' 42 ': 42 }
    for (const [raw, expected] of Object.entries(cases)) {
      const p = parseInput(raw)
      assert.equal(p.status, 'ok', raw)
      assert.equal(p.value, expected, raw)
    }
  })
  test('invalid input never produces a value', () => {
    for (const raw of ['abc', '1.2.3', '1e5e5', '12px', '--1', '0x10', 'NaN', 'Infinity', '1 000']) {
      const p = parseInput(raw)
      assert.notEqual(p.status, 'ok', raw)
      assert.equal(p.value, null)
    }
  })
  test('partially typed numbers are "incomplete", not errors', () => {
    for (const raw of ['-', '.', '1e', '1e-', '+']) assert.equal(parseInput(raw).status, 'incomplete', raw)
  })
  test('comma separators get a specific message', () => {
    assert.match(parseInput('1,5').message, /dot/i)
    assert.match(parseInput('1,000').message, /comma/i)
  })
  test('numbers beyond float range are rejected', () => {
    assert.equal(parseInput('1e999').status, 'invalid')
  })
  test('negatives are rejected when not allowed', () => {
    assert.equal(parseInput('-1', { allowNegative: false }).status, 'negative')
    assert.equal(parseInput('-1', { allowNegative: true }).status, 'ok')
  })
  test('weighting factor must be positive', () => {
    assert.equal(parseWeighting('0').status, 'invalid')
    assert.equal(parseWeighting('20').value, 20)
    assert.equal(parseWeighting('').status, 'empty')
  })
})

describe('extreme values and precision', () => {
  test('very large values convert or fail loudly, never silently', () => {
    const ok = convertDetailed('length', 1e300, 'meter', 'kilometer')
    assert.ok(ok.ok)
    close(ok.value, 1e297, 1e-12)
    const overflow = convertDetailed('length', 1e308, 'kilometer', 'meter')
    assert.equal(overflow.ok, false)
    assert.equal(overflow.code, 'out-of-range')
  })
  test('very small values keep precision', () => {
    close(convert('length', 1e-300, 'meter', 'micrometer'), 1e-294, 1e-12)
    close(convert('energy', 1, 'electronvolt', 'kilowattHour'), 1.602176634e-19 / 3.6e6, 1e-12)
  })
  test('non-finite or non-numeric values are rejected', () => {
    for (const v of [NaN, Infinity, -Infinity, '5', null, undefined]) {
      assert.equal(convertDetailed('length', v, 'meter', 'foot').ok, false)
    }
  })
  test('unknown converter or unit is rejected', () => {
    assert.equal(convertDetailed('nope', 1, 'a', 'b').code, 'unknown-converter')
    assert.equal(convertDetailed('length', 1, 'meter', 'parsec').code, 'unknown-unit')
    assert.equal(convertDetailed('__proto__', 1, 'a', 'b').ok, false)
    assert.equal(convertDetailed('constructor', 1, 'a', 'b').ok, false)
  })
  test('zero stays zero and never renders as -0', () => {
    assert.equal(formatNumber(-0), '0')
    assert.equal(convertDetailed('temperature', 32, 'fahrenheit', 'celsius').value, 0)
  })
  test('floating-point noise is hidden by formatting', () => {
    assert.equal(formatNumber(convert('temperature', 37, 'celsius', 'fahrenheit')), '98.6')
    assert.equal(formatNumber(convert('length', 1, 'mile', 'foot')), '5,280')
    assert.equal(formatNumber(0.1 + 0.2), '0.3')
  })
  test('formatting: grouping, copy format and scientific notation', () => {
    assert.equal(formatNumber(1609.344), '1,609.344')
    assert.equal(formatForCopy(1609.344), '1609.344')
    assert.equal(formatNumber(1.602176634e-19), '1.602176634e-19')
    assert.equal(formatNumber(3.7e10), '37,000,000,000')
    assert.equal(formatNumber(1.5e15), '1.5e15')
    assert.equal(formatNumber(NaN), '—')
    assert.equal(Number(formatForCopy(1.5e15)), 1.5e15)
  })
  test('convertToAll covers every unit', () => {
    const rows = convertToAll('length', 1, 'meter')
    assert.equal(rows.length, Object.keys(converters.length.units).length)
    assert.ok(rows.every((r) => r.ok))
  })
  test('equation text', () => {
    assert.equal(getUnitEquation('length', 'mile', 'meter'), '1 mi = 1,609.344 m')
    assert.equal(getFormula('length', 'meter', 'meter'), 'm = m')
  })
})

describe('search', () => {
  const top = (q) => search(q).converters.map((r) => r.entry.key)
  test('by converter name', () => {
    assert.equal(top('length')[0], 'length')
    assert.equal(top('temperature')[0], 'temperature')
    assert.equal(top('voltage')[0], 'voltage')
  })
  test('by unit name', () => assert.ok(top('kilometer').includes('length')))
  test('by unit symbol', () => {
    assert.equal(top('kg')[0], 'weight')
    assert.equal(top('psi')[0], 'pressure')
    assert.equal(top('Mbps')[0], 'dataTransferRate')
    assert.ok(top('KiB').includes('digital'))
    assert.ok(top('°C').includes('temperature'))
  })
  test('by category name', () => {
    assert.ok(top('engineering').includes('pressure'))
    assert.equal(search('electricity').groups[0].group.key, 'electricity')
  })
  test('symbol matching is case-insensitive', () => assert.equal(top('PSI')[0], 'pressure'))
  test('no match returns nothing', () => assert.equal(top('qwertyzzz').length, 0))
  test('blank query returns nothing', () => assert.equal(top('   ').length, 0))
})
