import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { STORAGE_KEYS, readString, writeString } from '../utils/storage.js'

const ThemeContext = createContext(null)

// Dark is the default. A previously saved choice always wins.
function getInitialTheme() {
  const saved = readString(STORAGE_KEYS.theme)
  return saved === 'light' || saved === 'dark' ? saved : 'dark'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
    writeString(STORAGE_KEYS.theme, theme)
  }, [theme])

  const toggleTheme = useCallback(
    (e) => {
      const root = document.documentElement
      const next = theme === 'dark' ? 'light' : 'dark'
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

      // Circular reveal from the toggle button where the browser supports it.
      if (!reduce && typeof document.startViewTransition === 'function') {
        const r = e?.currentTarget?.getBoundingClientRect?.()
        root.style.setProperty('--vt-x', `${r ? r.left + r.width / 2 : window.innerWidth - 40}px`)
        root.style.setProperty('--vt-y', `${r ? r.top + r.height / 2 : 40}px`)
        document.startViewTransition(() => {
          root.setAttribute('data-theme', next)
          root.style.colorScheme = next
        })
        setTheme(next)
        return
      }

      // Fallback: short colour transition.
      root.classList.add('theme-transition')
      window.setTimeout(() => root.classList.remove('theme-transition'), 300)
      setTheme(next)
    },
    [theme],
  )

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}
