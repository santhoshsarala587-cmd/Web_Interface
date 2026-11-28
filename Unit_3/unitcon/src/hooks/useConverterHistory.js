import { useEffect } from 'react'
import { useStore } from '../context/StoreContext.jsx'

/** Conversion history and recently opened converters (persisted in localStorage). */
export function useConverterHistory() {
  const { history, recent, isRecent, addHistory, addRecent, removeHistory, clearHistory, clearRecent } = useStore()
  return { history, recent, isRecent, addHistory, addRecent, removeHistory, clearHistory, clearRecent }
}

/**
 * Records a conversion once the person has paused typing. Invalid or incomplete
 * conversions (`entry` = null) are never saved.
 */
export function useRecordConversion(entry, delay = 600) {
  const { addHistory } = useStore()
  const sig = entry ? `${entry.converterKey}|${entry.input}|${entry.from}|${entry.to}|${entry.result}|${entry.weighting ?? ''}` : ''
  useEffect(() => {
    if (!entry) return undefined
    const t = window.setTimeout(() => addHistory(entry), delay)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, delay, addHistory])
}
