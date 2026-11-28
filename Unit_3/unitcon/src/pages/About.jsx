import { Link } from 'react-router-dom'
import { categoryGroups, getConverterCount, getUnitCount } from '../data/converters.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import Icon from '../components/Icon.jsx'

const VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.0'

const FEATURES = [
  { icon: 'zap', title: 'Instant results', text: 'Conversions update as you type, with a swap button, copy actions and an all-units comparison table.' },
  { icon: 'search', title: 'Search everything', text: 'Find a converter by name, category, unit name or symbol. Press Ctrl or ⌘ + K from any page.' },
  { icon: 'star', title: 'Favorites and history', text: 'Pin converters and repeat earlier conversions. Both are stored only in your browser.' },
  { icon: 'target', title: 'Careful with physics', text: 'Gray and sievert are not treated as equal, storage units never mix 1000 and 1024, and temperatures below absolute zero are rejected.' },
  { icon: 'book', title: 'Learn the units', text: 'Short guides explain SI, pressure, temperature, storage and electrical units with worked examples.' },
  { icon: 'keyboard', title: 'Keyboard friendly', text: 'Searchable unit menus, visible focus, screen reader announcements and reduced-motion support.' },
]

const STACK = [
  ['React 18', 'Component UI'],
  ['React Router 6', 'Client-side routing'],
  ['Vite 5', 'Dev server and build'],
  ['Plain CSS', 'Design tokens, light and dark themes'],
  ['localStorage', 'Favorites, history and theme'],
]

export default function About() {
  usePageTitle('About')
  return (
    <div className="page-wrap">
      <header className="page-head">
        <h1 className="page-title">About UnitCon</h1>
        <p className="page-subtitle">
          UnitCon is a unit converter for everyday and technical measurements, from length and weight to electricity,
          magnetism and radiology. It is {getConverterCount()} converters and {getUnitCount()} units in one fast, private page.
        </p>
      </header>

      <section className="about-block">
        <h2>Why UnitCon exists</h2>
        <p>
          Conversion tools are often cluttered, slow or vague about what they are actually converting. UnitCon aims to be the opposite:
          one clear converter per quantity, exact factors, and honest notes where a conversion has limits, such as the 30-day month
          or the difference between mass and weight.
        </p>
      </section>

      <section className="about-block">
        <h2>Main features</h2>
        <div className="why-grid">
          {FEATURES.map((f) => (
            <div className="why-card" key={f.title}>
              <span className="why-icon"><Icon name={f.icon} size={22} /></span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-block">
        <h2>Supported categories</h2>
        <ul className="chips">
          {categoryGroups.map((g) => (
            <li key={g.key}><Link to={`/category/${g.key}`} className="chip chip-link"><Icon name={g.icon} size={14} /> {g.name} ({g.converters.length})</Link></li>
          ))}
        </ul>
      </section>

      <div className="about-split">
        <section className="about-block">
          <h2><Icon name="globe" size={20} /> Browser-based conversion</h2>
          <p>
            Every calculation runs in JavaScript on your device. There is no server that receives your numbers, and the app works the
            same after the page has loaded.
          </p>
        </section>
        <section className="about-block">
          <h2><Icon name="lock" size={20} /> Privacy</h2>
          <p>
            UnitCon has no accounts and sends no conversion data anywhere. Favorites, history and your theme choice are saved in your
            browser’s local storage, and you can clear them any time from the <Link to="/favorites">Favorites page</Link>.
          </p>
        </section>
      </div>

      <section className="about-block">
        <h2><Icon name="code" size={20} /> Technology</h2>
        <dl className="stack-list">
          {STACK.map(([name, role]) => (
            <div key={name}><dt>{name}</dt><dd>{role}</dd></div>
          ))}
        </dl>
        <p className="about-version">Version {VERSION}</p>
      </section>
    </div>
  )
}
