import { useState } from 'react'
import Favorites from '../components/Favorites.jsx'
import History from '../components/History.jsx'
import Icon from '../components/Icon.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { useUI } from '../context/UIContext.jsx'
import { isStorageAvailable } from '../utils/storage.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function FavoritesPage() {
  usePageTitle('Favorites and History')
  const { clearAll } = useStore()
  const { toast } = useUI()
  const { theme } = useTheme()
  const [confirming, setConfirming] = useState(false)

  function onClearAll() {
    if (!confirming) {
      setConfirming(true)
      return
    }
    clearAll()
    setConfirming(false)
    toast('Saved data cleared')
  }

  return (
    <div className="page-wrap">
      <header className="page-head">
        <h1 className="page-title">Favorites and history</h1>
        <p className="page-subtitle">Your saved converters and recent conversions. Everything here is stored in this browser only.</p>
      </header>

      {!isStorageAvailable() && (
        <div className="callout callout-warn" role="note">
          <Icon name="alert" size={18} />
          <div><p><strong>Browser storage is unavailable.</strong></p><p>Favorites and history work during this visit but will not be kept after you close the page.</p></div>
        </div>
      )}

      <Favorites showClear />
      <History />

      <section className="library-section" aria-labelledby="data-title">
        <div className="section-head"><h2 id="data-title">Saved data</h2></div>
        <div className="card data-card">
          <p>
            UnitCon saves favorites, conversion history, recently opened converters and your theme ({theme}). Nothing is sent to a server.
          </p>
          <div className="data-actions">
            <button type="button" className={`btn ${confirming ? 'btn-danger' : 'btn-secondary'} btn-sm`} onClick={onClearAll}>
              <Icon name="trash" size={15} /> {confirming ? 'Confirm: clear everything' : 'Clear all saved data'}
            </button>
            {confirming && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>Cancel</button>}
          </div>
        </div>
      </section>
    </div>
  )
}
