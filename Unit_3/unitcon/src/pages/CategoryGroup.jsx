import { useMemo, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { categoryGroups } from '../data/converters.js'
import { search } from '../utils/search.js'
import { useDebounce } from '../hooks/useDebounce.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import ConverterCard from '../components/ConverterCard.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'

export default function CategoryGroup() {
  const { groupKey } = useParams()
  const group = categoryGroups.find((g) => g.key === groupKey)
  if (!group) return <Navigate to="/all-units" replace />
  return <CategoryView key={group.key} group={group} />
}

function CategoryView({ group }) {
  usePageTitle(group.label)
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query, 120).trim()

  const keys = useMemo(() => {
    if (!debounced) return group.converters
    const hits = new Set(search(debounced, { limit: 100 }).converters.map((r) => r.entry.key))
    return group.converters.filter((k) => hits.has(k))
  }, [debounced, group])

  // Related: categories that share converters first, then the neighbours in order.
  const related = useMemo(() => {
    const shared = categoryGroups.filter((g) => g.key !== group.key && g.converters.some((k) => group.converters.includes(k)))
    const rest = categoryGroups.filter((g) => g.key !== group.key && !shared.includes(g))
    return [...shared, ...rest].slice(0, 3)
  }, [group])

  return (
    <div className="page-wrap">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><Icon name="chevron-right" size={14} />
        <Link to="/all-units">All Converters</Link><Icon name="chevron-right" size={14} />
        <span aria-current="page">{group.name}</span>
      </nav>

      <header className="page-head category-head">
        <span className="category-icon"><Icon name={group.icon} size={30} /></span>
        <div>
          <h1 className="page-title">{group.label}</h1>
          <p className="page-subtitle">{group.description}</p>
          <p className="page-meta">{group.converters.length} converters in this category</p>
        </div>
      </header>

      <div className="directory-controls">
        <div className="search-field standalone">
          <Icon name="search" size={20} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${group.name.toLowerCase()} converters`}
            aria-label={`Search ${group.name} converters`}
            autoComplete="off"
            spellCheck="false"
          />
          {query && (
            <button type="button" className="icon-btn small" aria-label="Clear search" onClick={() => setQuery('')}>
              <Icon name="x" size={16} />
            </button>
          )}
        </div>
      </div>

      {keys.length === 0 ? (
        <EmptyState title={`Nothing in ${group.name} matches “${debounced}”`} action={<Link className="btn btn-secondary btn-sm" to="/all-units">Search all converters</Link>}>
          Try a different name, unit or symbol, or search every category.
        </EmptyState>
      ) : (
        <div className="conv-grid" key={debounced}>
          {keys.map((k, i) => <ConverterCard key={k} converterKey={k} index={i} />)}
        </div>
      )}

      <section className="related" aria-labelledby="related-title">
        <h2 id="related-title">Related categories</h2>
        <div className="cat-grid three">
          {related.map((g, i) => <CategoryCard key={g.key} group={g} index={i} />)}
        </div>
      </section>
    </div>
  )
}
