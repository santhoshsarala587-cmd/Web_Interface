import { Link } from 'react-router-dom'
import { categoryGroups, converters, getConverterCount } from '../data/converters.js'
import Logo from './Logo.jsx'
import Icon from './Icon.jsx'
import { scrollToTop } from './BackToTop.jsx'

const POPULAR = ['length', 'weight', 'temperature', 'volume', 'speed', 'area']

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo />
          <p>
            A fast, private unit converter. {getConverterCount()} converters, calculated entirely in your browser.
          </p>
          <p className="footer-privacy">
            <Icon name="lock" size={14} /> No accounts, no tracking, no server. Favorites and history stay in this browser and can be cleared any time.
          </p>
        </div>

        <nav className="footer-col" aria-label="Popular converters">
          <h2>Popular converters</h2>
          <ul>
            {POPULAR.map((k) => (
              <li key={k}><Link to={`/convert/${k}`}>{converters[k].label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Categories">
          <h2>Categories</h2>
          <ul className="footer-cats">
            {categoryGroups.map((g) => (
              <li key={g.key}><Link to={`/category/${g.key}`}>{g.name}</Link></li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="UnitCon">
          <h2>UnitCon</h2>
          <ul>
            <li><Link to="/all-units">All converters</Link></li>
            <li><Link to="/articles">Articles</Link></li>
            <li><Link to="/favorites">Favorites and history</Link></li>
            <li><Link to="/about">About</Link></li>
          </ul>
        </nav>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} UnitCon. Built with React.</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={scrollToTop}>
          <Icon name="arrow-up" size={16} /> Back to top
        </button>
      </div>
    </footer>
  )
}
