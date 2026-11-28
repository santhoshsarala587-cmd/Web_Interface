import { useState } from 'react'
import { useFavorites } from '../hooks/useFavorites.js'
import { useUI } from '../context/UIContext.jsx'
import { converters } from '../data/converters.js'
import Icon, { FilledStar } from './Icon.jsx'
import { burstFromElement } from '../utils/burst.js'

export default function FavoriteButton({ converterKey, withLabel = false, className = '', onRemove }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const { toast } = useUI()
  const [pops, setPops] = useState(0)
  const active = isFavorite(converterKey)
  const name = converters[converterKey]?.label ?? 'converter'

  function onClick(e) {
    e.preventDefault()
    e.stopPropagation()
    if (active && onRemove) {
      // Parent animates the card out, then removes it.
      onRemove(converterKey)
      toast(`${name} removed from favorites`)
      return
    }
    const el = e.currentTarget
    const added = toggleFavorite(converterKey)
    if (added) burstFromElement(el, { colors: ['var(--warn)', '#ffd86b', 'var(--accent)'], count: 16, spread: 70 })
    setPops((n) => n + 1)
    toast(added ? `${name} added to favorites` : `${name} removed from favorites`)
  }

  return (
    <button
      type="button"
      className={`fav-btn ${active ? 'is-active' : ''} ${withLabel ? 'with-label' : ''} ${className}`.trim()}
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      title={active ? 'Remove from favorites' : 'Add to favorites'}
    >
      <span key={pops} className={pops ? 'fav-icon pop' : 'fav-icon'}>
        {active ? <FilledStar size={18} /> : <Icon name="star" size={18} />}
      </span>
      {withLabel && <span>{active ? 'Favorited' : 'Favorite'}</span>}
    </button>
  )
}
