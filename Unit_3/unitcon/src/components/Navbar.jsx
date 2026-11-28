import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { categoryGroups } from '../data/converters.js'
import { useTheme } from '../context/ThemeContext.jsx'
import { useUI } from '../context/UIContext.jsx'
import { useOnClickOutside } from '../hooks/useOnClickOutside.js'
import { isMac } from '../utils/dom.js'
import Logo from './Logo.jsx'
import Icon from './Icon.jsx'

const LINKS = [
  { to: '/all-units', label: 'All Converters' },
  { to: '/favorites', label: 'Favorites' },
  { to: '/articles', label: 'Articles' },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef(null)
  const dropdownBtnRef = useRef(null)
  const { theme, toggleTheme } = useTheme()
  const { openSearch, openHelp } = useUI()
  const { pathname } = useLocation()

  const closeDropdown = useCallback(() => setDropdownOpen(false), [])
  useOnClickOutside(dropdownRef, closeDropdown, dropdownOpen)

  useEffect(() => {
    setDropdownOpen(false)
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function onKey(e) {
      if (e.key !== 'Escape') return
      if (dropdownOpen) {
        setDropdownOpen(false)
        dropdownBtnRef.current?.focus()
      } else if (mobileOpen) setMobileOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [dropdownOpen, mobileOpen])

  function onDropdownKeyDown(e) {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
    const items = [...(dropdownRef.current?.querySelectorAll('.dropdown-item') || [])]
    if (!items.length) return
    e.preventDefault()
    if (!dropdownOpen) {
      setDropdownOpen(true)
      return
    }
    const i = items.indexOf(document.activeElement)
    const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length
    items[i === -1 && e.key === 'ArrowUp' ? items.length - 1 : next].focus()
  }

  const convertersActive = pathname.startsWith('/category') || pathname.startsWith('/convert')
  const mod = isMac() ? '⌘' : 'Ctrl'

  return (
    <header className={`navbar ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="navbar-inner">
        <Logo />

        <nav className="nav-links" aria-label="Primary">
          <div className="nav-dropdown" ref={dropdownRef} onKeyDown={onDropdownKeyDown}>
            <button
              ref={dropdownBtnRef}
              type="button"
              className={`nav-link nav-dropdown-btn ${convertersActive ? 'active' : ''}`}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              aria-controls="converters-menu"
              onClick={() => setDropdownOpen((o) => !o)}
            >
              Converters
              <Icon name="chevron-down" size={16} className={`chevron ${dropdownOpen ? 'open' : ''}`} />
            </button>
            {dropdownOpen && (
              <div className="dropdown-menu" id="converters-menu">
                {categoryGroups.map((group, i) => (
                  <Link key={group.key} to={`/category/${group.key}`} className="dropdown-item" style={{ '--i': i }}>
                    <span className="dropdown-icon"><Icon name={group.icon} size={18} /></span>
                    <span className="dropdown-text">
                      <span className="dropdown-name">{group.name}</span>
                      <span className="dropdown-count">{group.converters.length} converters</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-actions">
          <button type="button" className="search-trigger" onClick={openSearch} aria-label="Search converters" aria-keyshortcuts="Control+K Meta+K">
            <Icon name="search" size={18} />
            <span className="search-trigger-label">Search</span>
            <span className="search-trigger-kbd" aria-hidden="true"><kbd>{mod}</kbd><kbd>K</kbd></span>
          </button>
          <button type="button" className="icon-btn hide-mobile" onClick={openHelp} aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">
            <Icon name="keyboard" size={18} />
          </button>
          <button
            type="button"
            className={`icon-btn theme-toggle ${theme}`}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <span className="theme-icon theme-sun"><Icon name="sun" size={18} /></span>
            <span className="theme-icon theme-moon"><Icon name="moon" size={18} /></span>
          </button>
          <button
            type="button"
            className="icon-btn menu-toggle"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            <Icon name={mobileOpen ? 'x' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`mobile-panel ${mobileOpen ? 'open' : ''}`} aria-hidden={!mobileOpen}>
        <nav aria-label="Mobile">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `mobile-link ${isActive ? 'active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
          <p className="mobile-heading">Categories</p>
          <div className="mobile-cats">
            {categoryGroups.map((g) => (
              <Link key={g.key} to={`/category/${g.key}`} className="mobile-cat">
                <Icon name={g.icon} size={18} />
                {g.name}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}
