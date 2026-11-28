import { useEffect } from 'react'

/** Calls `handler` when a pointer press lands outside `ref` (only while `active`). */
export function useOnClickOutside(ref, handler, active = true) {
  useEffect(() => {
    if (!active) return undefined
    function onPress(e) {
      if (ref.current && !ref.current.contains(e.target)) handler(e)
    }
    document.addEventListener('mousedown', onPress)
    document.addEventListener('touchstart', onPress, { passive: true })
    return () => {
      document.removeEventListener('mousedown', onPress)
      document.removeEventListener('touchstart', onPress)
    }
  }, [ref, handler, active])
}
