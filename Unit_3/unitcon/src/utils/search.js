import { categoryGroups, converters, getGroupsForConverter } from '../data/converters.js'

// Search across converters, categories, unit names and unit symbols.

export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/µ|μ/g, 'u')
    .replace(/[²]/g, '2')
    .replace(/[³]/g, '3')
    .trim()
}

const camelToWords = (s) => s.replace(/([a-z])([A-Z0-9])/g, '$1 $2')

let cachedIndex = null

export function buildIndex() {
  if (cachedIndex) return cachedIndex
  cachedIndex = Object.entries(converters).map(([key, conv]) => {
    const groups = getGroupsForConverter(key)
    return {
      key,
      label: conv.label,
      iconName: conv.iconName,
      description: conv.description || '',
      nLabel: normalize(conv.label),
      nKey: normalize(camelToWords(key)),
      nAliases: (conv.aliases || []).map(normalize),
      groups,
      nGroups: groups.flatMap((g) => [normalize(g.name), normalize(g.label)]),
      units: Object.entries(conv.units).map(([uk, u]) => ({
        key: uk,
        label: u.label,
        symbol: u.symbol,
        nLabel: normalize(u.label),
        nSymbol: normalize(u.symbol),
        nKey: normalize(camelToWords(uk)),
      })),
    }
  })
  return cachedIndex
}

function scoreToken(entry, token) {
  let score = 0
  let unit = null

  // Converter name
  if (entry.nLabel === token) score = Math.max(score, 120)
  else if (entry.nLabel.startsWith(token)) score = Math.max(score, 100)
  else if (entry.nLabel.split(/[\s/]+/).some((w) => w.startsWith(token))) score = Math.max(score, 85)
  else if (token.length > 2 && entry.nLabel.includes(token)) score = Math.max(score, 60)

  if (entry.nKey.startsWith(token) && token.length > 1) score = Math.max(score, 70)

  // Aliases
  for (const a of entry.nAliases) {
    if (a === token) score = Math.max(score, 75)
    else if (token.length > 1 && a.startsWith(token)) score = Math.max(score, 55)
  }

  // Categories
  for (const g of entry.nGroups) {
    if (g === token) score = Math.max(score, 40)
    else if (token.length > 1 && g.startsWith(token)) score = Math.max(score, 30)
  }

  // Units (name, symbol, key)
  for (const u of entry.units) {
    let s = 0
    if (u.nSymbol === token) s = 90
    else if (u.nLabel === token || u.nKey === token) s = 80
    else if (token.length > 1 && u.nLabel.split(/[\s/()·-]+/).some((w) => w.startsWith(token))) s = 55
    else if (token.length > 1 && u.nSymbol.startsWith(token)) s = 45
    else if (token.length > 2 && u.nLabel.includes(token)) s = 30
    if (s > score || (s === score && s > 0 && !unit)) {
      if (s > 0) unit = u
    }
    score = Math.max(score, s)
  }
  return { score, unit }
}

/**
 * Returns { converters: [...], groups: [...] } – ranked results for `query`.
 * Every whitespace-separated token must match something for a converter to qualify.
 */
export function search(query, { limit = 12 } = {}) {
  const q = normalize(query)
  if (!q) return { converters: [], groups: [] }
  const tokens = q.split(/\s+/).filter(Boolean)
  const index = buildIndex()

  const results = []
  for (const entry of index) {
    let total = 0
    let matchedUnit = null
    let ok = true
    for (const t of tokens) {
      const { score, unit } = scoreToken(entry, t)
      if (score === 0) { ok = false; break }
      total += score
      if (unit && !matchedUnit) matchedUnit = unit
    }
    if (ok) {
      // Only surface the matched unit when the converter name itself did not match.
      const nameMatch = tokens.every((t) => entry.nLabel.includes(t))
      results.push({ entry, score: total, unit: nameMatch ? null : matchedUnit })
    }
  }
  results.sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label))

  const groups = categoryGroups
    .filter((g) => tokens.every((t) => normalize(g.name).startsWith(t) || normalize(g.label).includes(t)))
    .map((g) => ({ group: g }))

  return { converters: results.slice(0, limit), groups }
}
