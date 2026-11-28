import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isModalOpen, isTypingTarget } from '../utils/dom.js'
import Toast from '../components/Toast.jsx'
import SearchModal from '../components/SearchModal.jsx'
import ShortcutsModal from '../components/ShortcutsModal.jsx'

// Global UI state: search modal, shortcuts help, toasts, and the global keyboard shortcuts.

const UIContext = createContext(null)
const TOAST_MS = 2400

export function UIProvider({ children }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)
  const timers = useRef(new Map())
  const location = useLocation()
  const navigate = useNavigate()

  const dismissToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id))
    window.clearTimeout(timers.current.get(id))
    timers.current.delete(id)
  }, [])

  const toast = useCallback(
    (message, { tone = 'success' } = {}) => {
      const id = ++idRef.current
      setToasts((t) => [...t.slice(-2), { id, message, tone }])
      timers.current.set(id, window.setTimeout(() => dismissToast(id), TOAST_MS))
    },
    [dismissToast],
  )

  useEffect(() => {
    const map = timers.current
    return () => map.forEach((t) => window.clearTimeout(t))
  }, [])

  const openSearch = useCallback(() => {
    setHelpOpen(false)
    setSearchOpen(true)
  }, [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const openHelp = useCallback(() => {
    setSearchOpen(false)
    setHelpOpen(true)
  }, [])
  const closeHelp = useCallback(() => setHelpOpen(false), [])

  // Close dialogs when the route changes.
  useEffect(() => {
    setSearchOpen(false)
    setHelpOpen(false)
  }, [location.pathname])

  // Global shortcuts. They never fire while the person is typing in a field.
  useEffect(() => {
    function onKeyDown(e) {
      // Ctrl/Cmd + K works everywhere, even inside inputs.
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setHelpOpen(false)
        setSearchOpen((o) => !o)
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
      if (isTypingTarget(e.target) || isModalOpen()) return
      if (e.key === '/') {
        e.preventDefault()
        openSearch()
      } else if (e.key === '?') {
        e.preventDefault()
        openHelp()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openSearch, openHelp])

  const value = useMemo(
    () => ({ toast, openSearch, closeSearch, openHelp, closeHelp, searchOpen, helpOpen, navigate }),
    [toast, openSearch, closeSearch, openHelp, closeHelp, searchOpen, helpOpen, navigate],
  )

  return (
    <UIContext.Provider value={value}>
      {children}
      {searchOpen && <SearchModal onClose={closeSearch} />}
      {helpOpen && <ShortcutsModal onClose={closeHelp} />}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </UIContext.Provider>
  )
}

export function useUI() {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used inside <UIProvider>')
  return ctx
}
