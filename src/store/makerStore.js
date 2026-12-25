import { create } from 'zustand'

const useMakerStore = create((set) => ({
  // Filtres actifs
  sortBy: null,              // null | 'urgent' | 'distance' | 'recent'
  maxDistance: 100,           // km (défaut 100km = tout afficher)
  // Mots-clés sélectionnés (tag_ids). Auparavant on filtrait par catégorie,
  // mais avec le nouveau système Leboncoin l'utilisateur n'a plus accès aux
  // catégories — il filtre directement par mots-clés (= tags).
  selectedTagIds: [],
  // Position GPS [lat, lng], partagée entre les écrans Maker (cf. useUserPosition)
  userLocation: null,

  // Accepte une valeur ou une fonction (prev) => next, comme un setState React
  setUserLocation: (next) => set((s) => ({
    userLocation: typeof next === 'function' ? next(s.userLocation) : next,
  })),
  setSortBy: (sortBy) => set({ sortBy }),
  setMaxDistance: (maxDistance) => set({ maxDistance }),
  setSelectedTagIds: (selectedTagIds) => set({ selectedTagIds }),

  resetFilters: () =>
    set({ sortBy: null, maxDistance: 100, selectedTagIds: [] }),
}))

export default useMakerStore
