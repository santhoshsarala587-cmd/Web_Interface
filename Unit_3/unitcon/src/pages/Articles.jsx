import { Link } from 'react-router-dom'
import { articles } from '../data/articles.js'
import { converters } from '../data/converters.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import Icon from '../components/Icon.jsx'

export default function Articles() {
  usePageTitle('Articles')
  return (
    <div className="page-wrap">
      <header className="page-head">
        <h1 className="page-title">Articles</h1>
        <p className="page-subtitle">Short guides to the units behind the converters: how they are defined, how they relate, and where people go wrong.</p>
      </header>
      <div className="article-grid">
        {articles.map((a, i) => (
          <article className="article-card" key={a.slug} style={{ '--i': i }}>
            <Link to={`/articles/${a.slug}`} className="article-link">
              <span className="article-icon"><Icon name="book" size={20} /></span>
              <h2>{a.title}</h2>
              <p>{a.summary}</p>
              <span className="article-meta">{a.minutes} min read · {a.related.length} related converters</span>
            </Link>
            <ul className="chips article-related" aria-label="Related converters">
              {a.related.slice(0, 3).map((k) => (
                <li key={k}><Link className="chip chip-link" to={`/convert/${k}`}>{converters[k].label}</Link></li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}
