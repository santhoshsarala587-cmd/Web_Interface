import { memo } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { converters } from '../data/converters.js'

function CategoryCard({ group, index = 0 }) {
  const preview = group.converters.slice(0, 3).map((k) => converters[k].label)
  return (
    <Link to={`/category/${group.key}`} className="cat-card" style={{ '--i': index }}>
      <span className="cat-icon">
        <Icon name={group.icon} size={22} />
      </span>
      <span className="cat-name">{group.name}</span>
      <span className="cat-count">{group.converters.length} converters</span>
      <span className="cat-preview">
        {preview.join(', ')}
        {group.converters.length > 3 ? ' and more' : ''}
      </span>
    </Link>
  )
}

export default memo(CategoryCard)
