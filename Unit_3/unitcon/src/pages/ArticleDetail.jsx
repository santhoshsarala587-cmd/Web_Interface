import { Link, Navigate, useParams } from 'react-router-dom'
import { articles, getArticle } from '../data/articles.js'
import { converters } from '../data/converters.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import Icon from '../components/Icon.jsx'

export default function ArticleDetail() {
  const { slug } = useParams()
  const article = getArticle(slug)
  usePageTitle(article?.title)
  if (!article) return <Navigate to="/articles" replace />

  const i = articles.indexOf(article)
  const prev = articles[i - 1]
  const next = articles[i + 1]

  return (
    <div className="page-wrap">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><Icon name="chevron-right" size={14} />
        <Link to="/articles">Articles</Link><Icon name="chevron-right" size={14} />
        <span aria-current="page">{article.title}</span>
      </nav>

      <article className="article">
        <header>
          <h1 className="page-title">{article.title}</h1>
          <p className="article-meta">{article.minutes} min read</p>
          <p className="article-intro">{article.intro}</p>
        </header>

        {article.sections.map((s) => (
          <section key={s.heading} className="article-section">
            <h2>{s.heading}</h2>
            {s.body.map((p, k) => <p key={k}>{p}</p>)}
            {s.list && <ul className="article-list">{s.list.map((li) => <li key={li}>{li}</li>)}</ul>}
            {s.formulas && (
              <dl className="formula-list">
                {s.formulas.map((f, k) => (
                  <div className="formula" key={k}>
                    <dt>{f.label}</dt>
                    <dd><code>{f.expr}</code></dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}

        {article.examples?.length > 0 && (
          <section className="article-section">
            <h2>Worked examples</h2>
            <div className="example-grid">
              {article.examples.map((ex) => (
                <div className="example" key={ex.title}>
                  <h3>{ex.title}</h3>
                  <p>{ex.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="article-section">
          <h2>Try the converters</h2>
          <ul className="chips">
            {article.related.map((k) => (
              <li key={k}><Link className="chip chip-link" to={`/convert/${k}`}><Icon name={converters[k].iconName} size={14} /> {converters[k].label}</Link></li>
            ))}
          </ul>
        </section>
      </article>

      <nav className="article-pager" aria-label="More articles">
        {prev ? <Link to={`/articles/${prev.slug}`} className="pager-link"><Icon name="chevron-left" size={18} /><span><small>Previous</small>{prev.title}</span></Link> : <span />}
        {next ? <Link to={`/articles/${next.slug}`} className="pager-link next"><span><small>Next</small>{next.title}</span><Icon name="chevron-right" size={18} /></Link> : <span />}
      </nav>
    </div>
  )
}
