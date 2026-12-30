import { create } from 'zustand'

/**
 * Fenêtre « Téléchargez l'application » (site sur téléphone, sans compte).
 * `returnTo` : où revenir si la personne préfère s'inscrire sur le site.
 */
const useAppPromptStore = create((set) => ({
  returnTo: null,
  show: (returnTo) => set({ returnTo }),
  hide: () => set({ returnTo: null }),
}))

export default useAppPromptStore
