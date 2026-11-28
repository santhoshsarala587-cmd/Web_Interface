import { memo } from 'react'
import { Link } from 'react-router-dom'
import { converters, getGroupsForConverter } from '../data/converters.js'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icon.jsx'
import FavoriteButton from './FavoriteButton.jsx'

function ConverterCard({ converterKey, index = 0, showGroups = false, onRemoveFavorite }) {
  const conv = converters[converterKey]
  const { isFavorite, isRecent } = useStore()
  if (!conv) return null
  const unitCount = Object.keys(conv.units).length
  const recent = isRecent(converterKey)
  const favorite = isFavorite(converterKey)
  const groups = showGroups ? getGroupsForConverter(converterKey) : []

  return (
    <article className="conv-card" style={{ '--i': Math.min(index, 12) }}>
      <Link to={`/convert/${converterKey}`} className="conv-card-link">
        <span className="conv-icon">
          <Icon name={conv.iconName} size={22} />
        </span>
        <span className="conv-body">
          <span className="conv-name">{conv.label} Converter</span>
          {conv.description && <span className="conv-desc">{conv.description}</span>}
          <span className="conv-meta">
            <span>{unitCount} units</span>
            {groups.map((g) => (
              <span key={g.key} className="chip">{g.name}</span>
            ))}
            {recent && (
              <span className="chip chip-recent" title="You opened this recently">
                <Icon name="history" size={12} /> Recent
              </span>
            )}
            {favorite && <span className="sr-only">Favorite</span>}
          </span>
        </span>
      </Link>
      <FavoriteButton converterKey={converterKey} className="conv-fav" onRemove={onRemoveFavorite} />
    </article>
  )
}

export default memo(ConverterCard)
