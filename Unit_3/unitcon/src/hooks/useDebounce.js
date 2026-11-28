import { useEffect, useState } from 'react'

/** Returns `value`, but only after it has stopped changing for `delay` ms. */
export function useDebounce(value, delay = 150) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(t)
  }, [value, delay])
  return debounced
}
