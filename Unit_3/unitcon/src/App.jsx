import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import BackToTop from './components/BackToTop.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import AmbientBackground from './components/AmbientBackground.jsx'
import UnitMarquee from './components/UnitMarquee.jsx'
import { useScrollReveal } from './hooks/useScrollReveal.js'
import { useSpotlight, useRipple } from './hooks/useSpotlight.js'
import Home from './pages/Home.jsx'
import AllUnits from './pages/AllUnits.jsx'
import CategoryGroup from './pages/CategoryGroup.jsx'
import Converter from './pages/Converter.jsx'
import FavoritesPage from './pages/FavoritesPage.jsx'
import NotFound from './pages/NotFound.jsx'
import './App.css'

// Content-heavy pages are loaded on demand to keep the first load small.
const Articles = lazy(() => import('./pages/Articles.jsx'))
const ArticleDetail = lazy(() => import('./pages/ArticleDetail.jsx'))
const About = lazy(() => import('./pages/About.jsx'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  useSpotlight()
  useRipple()
  useScrollReveal()
  return (
    <div className="app-shell">
      <ScrollProgress />
      <AmbientBackground />
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollToTop />
      <Navbar />
      <main id="main" tabIndex={-1}>
        <div className="page-enter" key={pathname}>
          <Suspense fallback={<div className="page-wrap"><p className="loading" role="status">Loading…</p></div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/all-units" element={<AllUnits />} />
              <Route path="/category/:groupKey" element={<CategoryGroup />} />
              <Route path="/convert/:key" element={<Converter />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/articles" element={<Articles />} />
              <Route path="/articles/:slug" element={<ArticleDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
      </main>
      {pathname !== '/' && <UnitMarquee />}
      <Footer />
      <BackToTop />
    </div>
  )
}
