// Safe wrappers around localStorage. Storage can be missing (privacy modes, blocked
// cookies) or hold stale/corrupt data, so every read is validated and every write guarded.

export const STORAGE_KEYS = {
  theme: 'unitcon-theme',
  favorites: 'unitcon:favorites',
  history: 'unitcon:history',
  recent: 'unitcon:recent',
}

function getStore() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const probe = '__unitcon_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return null
  }
}

export function isStorageAvailable() {
  return getStore() !== null
}

export function readString(key, fallback = null) {
  try {
    const store = getStore()
    const v = store ? store.getItem(key) : null
    return v === null ? fallback : v
  } catch {
    return fallback
  }
}

export function writeString(key, value) {
  try {
    const store = getStore()
    if (!store) return false
    store.setItem(key, value)
    return true
  } catch {
    return false
  }
}

/** Read JSON and run it through `validate`, which returns a clean value (or throws / returns undefined). */
export function readJSON(key, validate, fallback) {
  try {
    const store = getStore()
    const raw = store ? store.getItem(key) : null
    if (raw === null) return fallback
    const cleaned = validate(JSON.parse(raw))
    return cleaned === undefined ? fallback : cleaned
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    const store = getStore()
    if (!store) return false
    store.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeKey(key) {
  try {
    getStore()?.removeItem(key)
  } catch {
    /* ignore */
  }
}
