import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { categoryGroups, getConverterCount, getUnitCount } from '../data/converters.js'
import { useConverterHistory } from '../hooks/useConverterHistory.js'
import ConverterCard from '../components/ConverterCard.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import QuickConverter from '../components/QuickConverter.jsx'
import SearchBox from '../components/SearchBox.jsx'
import Favorites from '../components/Favorites.jsx'
import History from '../components/History.jsx'
import Reveal from '../components/Reveal.jsx'
import CountUp from '../components/CountUp.jsx'
import UnitMarquee from '../components/UnitMarquee.jsx'
import Icon from '../components/Icon.jsx'

const FEATURED = ['length', 'weight', 'temperature', 'volume', 'speed', 'area']
const SHORTCUTS = [
  { key: 'length', text: 'km to miles', q: 'from=kilometer&to=mile&v=10' },
  { key: 'temperature', text: '°C to °F', q: 'from=celsius&to=fahrenheit&v=25' },
  { key: 'weight', text: 'kg to lb', q: 'from=kilogram&to=pound&v=70' },
  { key: 'digital', text: 'GB to GiB', q: 'from=gigabyte&to=gibibyte&v=500' },
  { key: 'pressure', text: 'bar to psi', q: 'from=bar&to=psi&v=2.2' },
]

const WHY = [
  { icon: 'zap', title: 'Fast', text: 'Results update as you type. There is no submit button and nothing to wait for.' },
  { icon: 'calculator', title: 'Simple', text: 'One converter per quantity, searchable units and a swap button. No clutter.' },
  { icon: 'target', title: 'Accurate', text: 'Factors come from exact definitions where they exist, and the engine is covered by automated tests.' },
  { icon: 'lock', title: 'Private', text: 'Every conversion runs in your browser. Nothing you enter is sent anywhere.' },
]

const HEADLINE = ['Convert', 'Anything.', 'Instantly.']
const PLACEHOLDERS = ['Search converters, units or symbols', 'Try “psi”', 'Try “kilometer”', 'Try “voltage”', 'Try “kg”', 'Try “GiB”']

// Unit chips that orbit the quick converter.
const ORBITS = [
  { r: 'r1', dur: 38, chips: [{ t: 'km', a: 0 }, { t: 'kg', a: 120 }, { t: '°C', a: 240 }] },
  { r: 'r2', dur: 26, chips: [{ t: 'psi', a: 60 }, { t: 'kWh', a: 200 }, { t: 'GB', a: 320 }] },
]

export default function Home() {
  const { recent, history } = useConverterHistory()
  const converterCount = getConverterCount()
  const unitCount = getUnitCount()
  const heroRef = useRef(null)

  // Soft glow that follows the cursor across the hero.
  function onHeroMove(e) {
    const el = heroRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--hx', `${e.clientX - r.left}px`)
    el.style.setProperty('--hy', `${e.clientY - r.top}px`)
  }

  return (
    <>
      <section className="hero" ref={heroRef} onPointerMove={onHeroMove}>
        <div className="hero-bg" aria-hidden="true">
          <span className="blob blob-a" />
          <span className="blob blob-b" />
          <span className="hero-grid" />
          <span className="hero-spot" />
        </div>
        <div className="hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title" aria-label={HEADLINE.join(' ')}>
              {HEADLINE.map((w, i) => (
                <span key={w} className="hero-word" style={{ '--i': i }} aria-hidden="true">{w}{' '}</span>
              ))}
            </h1>
            <p className="hero-sub anim-up" style={{ '--d': '380ms' }}>
              {converterCount} converters and {unitCount} units across {categoryGroups.length} categories, from everyday length and
              temperature to electricity and radiology. Exact factors, instant results.
            </p>
            <div className="hero-search anim-up" style={{ '--d': '480ms' }}>
              <SearchBox variant="hero" placeholders={PLACEHOLDERS} />
            </div>
            <div className="hero-actions anim-up" style={{ '--d': '560ms' }}>
              <Link to="/all-units" className="btn btn-primary">Browse All Converters</Link>
              <Link to="/articles" className="btn btn-secondary">Read the guides</Link>
            </div>
            <div className="shortcuts anim-up" style={{ '--d': '640ms' }}>
              <span className="shortcuts-label">Popular conversions</span>
              <ul>
                {SHORTCUTS.map((s) => (
                  <li key={s.text}>
                    <Link className="chip chip-link" to={`/convert/${s.key}?${s.q}`}>{s.text}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <dl className="stats anim-up" style={{ '--d': '720ms' }}>
              <div className="stat"><dt>Converters</dt><dd><CountUp to={converterCount} /></dd></div>
              <div className="stat"><dt>Units</dt><dd><CountUp to={unitCount} delay={650} /></dd></div>
              <div className="stat"><dt>Categories</dt><dd><CountUp to={categoryGroups.length} delay={800} /></dd></div>
            </dl>
          </div>
          <div className="hero-widget anim-pop" style={{ '--d': '350ms' }}>
            <div className="orbit" aria-hidden="true">
              {ORBITS.map((o) => (
                <span key={o.r} className={`orbit-ring ${o.r}`} style={{ '--dur': `${o.dur}s` }}>
                  {o.chips.map((c) => (
                    <span key={c.t} className="orbit-arm" style={{ '--a': `${c.a}deg` }}>
                      <span className="orbit-chip"><span>{c.t}</span></span>
                    </span>
                  ))}
                </span>
              ))}
            </div>
            <QuickConverter />
          </div>
        </div>
      </section>

      <UnitMarquee />

      <div className="page-wrap home-sections">
        <Reveal as="section" aria-labelledby="popular-title">
          <div className="section-head">
            <div>
              <h2 id="popular-title">Popular converters</h2>
              <p className="section-sub">The conversions people reach for most.</p>
            </div>
            <Link to="/all-units" className="text-link">View all {converterCount}</Link>
          </div>
          <div className="conv-grid">
            {FEATURED.map((k, i) => <ConverterCard key={k} converterKey={k} index={i} />)}
          </div>
        </Reveal>

        <Reveal as="section" aria-labelledby="browse-title">
          <div className="section-head">
            <div>
              <h2 id="browse-title">Browse by category</h2>
              <p className="section-sub">{categoryGroups.length} groups covering {converterCount} converters.</p>
            </div>
          </div>
          <div className="cat-grid">
            {categoryGroups.map((g, i) => <CategoryCard key={g.key} group={g} index={i} />)}
          </div>
        </Reveal>

        {recent.length > 0 && (
          <Reveal as="section" aria-labelledby="recent-title">
            <div className="section-head">
              <div>
                <h2 id="recent-title">Recently used</h2>
                <p className="section-sub">Converters you opened lately.</p>
              </div>
            </div>
            <div className="conv-grid">
              {recent.slice(0, 4).map((k, i) => <ConverterCard key={k} converterKey={k} index={i} />)}
            </div>
          </Reveal>
        )}

        <Reveal>
          <Favorites title="Favorite converters" limit={6} />
        </Reveal>

        {history.length > 0 && (
          <Reveal>
            <History limit={5} title="Recent conversions" />
          </Reveal>
        )}

        <Reveal as="section" aria-labelledby="why-title">
          <div className="section-head">
            <div>
              <h2 id="why-title">Why UnitCon</h2>
              <p className="section-sub">A converter should be quick to use and easy to trust.</p>
            </div>
          </div>
          <div className="why-grid">
            {WHY.map((w, i) => (
              <div className="why-card" key={w.title} style={{ '--i': i }}>
                <span className="why-icon"><Icon name={w.icon} size={22} /></span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </>
  )
}
