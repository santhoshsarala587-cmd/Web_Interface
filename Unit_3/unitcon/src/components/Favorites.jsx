import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFavorites } from '../hooks/useFavorites.js'
import ConverterCard from './ConverterCard.jsx'
import EmptyState from './EmptyState.jsx'
import Icon from './Icon.jsx'

export default function Favorites({ title = 'Favorite converters', limit, showClear = false }) {
  const { favorites, toggleFavorite, clearFavorites } = useFavorites()
  const [leaving, setLeaving] = useState(() => new Set())
  const items = limit ? favorites.slice(0, limit) : favorites

  // Animate a card out, then remove it.
  function removeAnimated(key) {
    setLeaving((s) => new Set(s).add(key))
    window.setTimeout(() => {
      toggleFavorite(key)
      setLeaving((s) => {
        const n = new Set(s)
        n.delete(key)
        return n
      })
    }, 220)
  }

  return (
    <section className="library-section" aria-labelledby="fav-title">
      <div className="section-head">
        <h2 id="fav-title">{title}</h2>
        {showClear && favorites.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearFavorites}>
            <Icon name="trash" size={15} /> Remove all
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <EmptyState icon="star" title="No favorites yet" action={<Link className="btn btn-secondary btn-sm" to="/all-units">Browse converters</Link>}>
          Select the star on any converter to pin it here for quick access.
        </EmptyState>
      ) : (
        <div className="conv-grid">
          {items.map((k, i) => (
            <div key={k} className={`fav-item ${leaving.has(k) ? 'is-leaving' : ''}`}>
              <ConverterCard converterKey={k} index={i} onRemoveFavorite={removeAnimated} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
