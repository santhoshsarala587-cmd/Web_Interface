import { useStore } from '../context/StoreContext.jsx'

/** Favorite converters (persisted in localStorage). */
export function useFavorites() {
  const { favorites, isFavorite, toggleFavorite, clearFavorites } = useStore()
  return { favorites, isFavorite, toggleFavorite, clearFavorites }
}
