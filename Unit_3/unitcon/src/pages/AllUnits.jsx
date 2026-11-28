import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { categoryGroups, converterKeys, getConverterCount, getUnitCount } from '../data/converters.js'
import { search } from '../utils/search.js'
import { useDebounce } from '../hooks/useDebounce.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import ConverterCard from '../components/ConverterCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'

export default function AllUnits() {
  usePageTitle('All Converters')
  const [activeGroup, setActiveGroup] = useState('all')
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query, 120)
  const q = debounced.trim()

  const keys = useMemo(() => {
    // Searching always looks at every category, not just the selected tab.
    if (q) return search(q, { limit: 100 }).converters.map((r) => r.entry.key)
    if (activeGroup === 'all') return converterKeys
    return categoryGroups.find((g) => g.key === activeGroup)?.converters ?? []
  }, [q, activeGroup])

  const filtersActive = query !== '' || activeGroup !== 'all'
  function clearFilters() {
    setQuery('')
    setActiveGroup('all')
  }

  return (
    <div className="page-wrap">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><Icon name="chevron-right" size={14} /><span aria-current="page">All Converters</span>
      </nav>

      <header className="page-head">
        <h1 className="page-title">All Converters</h1>
        <p className="page-subtitle">
          {getConverterCount()} unique converters and {getUnitCount()} units across {categoryGroups.length} categories.
          Search by name, unit or symbol, or filter by category.
        </p>
      </header>

      <div className="directory-controls">
        <div className="search-field standalone">
          <Icon name="search" size={20} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search converters, units or symbols, e.g. kg"
            aria-label="Search all converters"
            autoComplete="off"
            spellCheck="false"
          />
          {query && (
            <button type="button" className="icon-btn small" aria-label="Clear search" onClick={() => setQuery('')}>
              <Icon name="x" size={16} />
            </button>
          )}
        </div>

        <div className="group-tabs" role="group" aria-label="Filter by category">
          <button type="button" className={`group-tab ${activeGroup === 'all' && !q ? 'active' : ''}`} aria-pressed={activeGroup === 'all'} onClick={() => setActiveGroup('all')}>
            All
          </button>
          {categoryGroups.map((g) => (
            <button
              type="button"
              key={g.key}
              className={`group-tab ${g.key === activeGroup && !q ? 'active' : ''}`}
              aria-pressed={g.key === activeGroup}
              onClick={() => setActiveGroup(g.key)}
            >
              <Icon name={g.icon} size={15} /> {g.name}
            </button>
          ))}
        </div>
      </div>

      <div className="results-bar" role="status" aria-live="polite">
        <span>
          {keys.length} {keys.length === 1 ? 'converter' : 'converters'}
          {q ? ` match “${q}” across all categories` : activeGroup !== 'all' ? ` in ${categoryGroups.find((g) => g.key === activeGroup).name}` : ''}
        </span>
        {filtersActive && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
            <Icon name="x" size={14} /> Clear filters
          </button>
        )}
      </div>

      {keys.length === 0 ? (
        <EmptyState title={`No converters match “${q}”`} action={<button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>Clear filters</button>}>
          Try a converter name (length), a unit (kilometer), a symbol (psi) or a category (electricity).
        </EmptyState>
      ) : (
        <div className="conv-grid" key={`${q}|${activeGroup}`}>
          {keys.map((k, i) => <ConverterCard key={k} converterKey={k} index={i} showGroups />)}
        </div>
      )}
    </div>
  )
}
