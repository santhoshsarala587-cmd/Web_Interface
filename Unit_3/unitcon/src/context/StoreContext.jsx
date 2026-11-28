import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { converters } from '../data/converters.js'
import { STORAGE_KEYS, readJSON, removeKey, writeJSON } from '../utils/storage.js'

// Favorites, conversion history and recently opened converters. All of it lives in the
// browser (localStorage) and is validated on every read; nothing is ever transmitted.

const MAX_HISTORY = 30
const MAX_RECENT = 8

const hasConverter = (k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(converters, k)

function validateFavorites(data) {
  if (!Array.isArray(data)) return undefined
  return [...new Set(data.filter(hasConverter))]
}

function validateRecent(data) {
  if (!Array.isArray(data)) return undefined
  return [...new Set(data.filter(hasConverter))].slice(0, MAX_RECENT)
}

function validateHistory(data) {
  if (!Array.isArray(data)) return undefined
  const clean = []
  for (const item of data) {
    if (!item || typeof item !== 'object') continue
    const conv = hasConverter(item.converterKey) ? converters[item.converterKey] : null
    if (!conv) continue
    if (!conv.units[item.from] || !conv.units[item.to]) continue
    if (typeof item.input !== 'string' || typeof item.result !== 'string') continue
    if (typeof item.t !== 'number' || !Number.isFinite(item.t)) continue
    clean.push({
      id: typeof item.id === 'string' ? item.id : `${item.t}-${clean.length}`,
      converterKey: item.converterKey,
      from: item.from,
      to: item.to,
      input: item.input.slice(0, 40),
      result: item.result.slice(0, 40),
      weighting: typeof item.weighting === 'string' ? item.weighting.slice(0, 20) : undefined,
      t: item.t,
    })
  }
  return clean.slice(0, MAX_HISTORY)
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [favorites, setFavorites] = useState(() => readJSON(STORAGE_KEYS.favorites, validateFavorites, []))
  const [history, setHistory] = useState(() => readJSON(STORAGE_KEYS.history, validateHistory, []))
  const [recent, setRecent] = useState(() => readJSON(STORAGE_KEYS.recent, validateRecent, []))

  // Keep multiple tabs in sync.
  useEffect(() => {
    function onStorage(e) {
      if (e.key === STORAGE_KEYS.favorites) setFavorites(readJSON(STORAGE_KEYS.favorites, validateFavorites, []))
      if (e.key === STORAGE_KEYS.history) setHistory(readJSON(STORAGE_KEYS.history, validateHistory, []))
      if (e.key === STORAGE_KEYS.recent) setRecent(readJSON(STORAGE_KEYS.recent, validateRecent, []))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Latest favorites, readable synchronously so toggleFavorite can report what it did.
  const favoritesRef = useRef(favorites)
  favoritesRef.current = favorites

  const toggleFavorite = useCallback((key) => {
    if (!hasConverter(key)) return false
    const current = favoritesRef.current
    const nowFavorite = !current.includes(key)
    const next = nowFavorite ? [key, ...current] : current.filter((k) => k !== key)
    favoritesRef.current = next
    setFavorites(next)
    writeJSON(STORAGE_KEYS.favorites, next)
    return nowFavorite
  }, [])

  const addRecent = useCallback((key) => {
    if (!hasConverter(key)) return
    setRecent((prev) => {
      if (prev[0] === key) return prev
      const next = [key, ...prev.filter((k) => k !== key)].slice(0, MAX_RECENT)
      writeJSON(STORAGE_KEYS.recent, next)
      return next
    })
  }, [])

  const addHistory = useCallback((entry) => {
    const [clean] = validateHistory([{ ...entry, t: Date.now() }]) || []
    if (!clean) return
    setHistory((prev) => {
      const last = prev[0]
      const same =
        last &&
        last.converterKey === clean.converterKey &&
        last.input === clean.input &&
        last.from === clean.from &&
        last.to === clean.to &&
        last.weighting === clean.weighting
      if (same) return prev
      const next = [{ ...clean, id: `${clean.t}-${Math.random().toString(36).slice(2, 7)}` }, ...prev].slice(0, MAX_HISTORY)
      writeJSON(STORAGE_KEYS.history, next)
      return next
    })
  }, [])

  const removeHistory = useCallback((id) => {
    setHistory((prev) => {
      const next = prev.filter((h) => h.id !== id)
      writeJSON(STORAGE_KEYS.history, next)
      return next
    })
  }, [])

  const clearHistory = useCallback(() => {
    removeKey(STORAGE_KEYS.history)
    setHistory([])
  }, [])

  const clearFavorites = useCallback(() => {
    removeKey(STORAGE_KEYS.favorites)
    setFavorites([])
  }, [])

  const clearRecent = useCallback(() => {
    removeKey(STORAGE_KEYS.recent)
    setRecent([])
  }, [])

  const clearAll = useCallback(() => {
    clearHistory()
    clearFavorites()
    clearRecent()
    removeKey(STORAGE_KEYS.theme)
  }, [clearHistory, clearFavorites, clearRecent])

  const value = useMemo(
    () => ({
      favorites,
      history,
      recent,
      isFavorite: (k) => favorites.includes(k),
      isRecent: (k) => recent.includes(k),
      toggleFavorite,
      addRecent,
      addHistory,
      removeHistory,
      clearHistory,
      clearFavorites,
      clearRecent,
      clearAll,
    }),
    [favorites, history, recent, toggleFavorite, addRecent, addHistory, removeHistory, clearHistory, clearFavorites, clearRecent, clearAll],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
