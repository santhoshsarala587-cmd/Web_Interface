import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · UnitCon` : 'UnitCon: Unit Converters'
  }, [title])
}
