import useAuthStore from '../store/authStore'
import useMakerStore from '../store/makerStore'

const TOULOUSE = [43.6047, 1.4442]

/**
 * Position de référence pour TOUTES les distances affichées : GPS du téléphone
 * s'il est connu, sinon ville du profil, sinon Toulouse. À utiliser partout,
 * sinon un même vœu affiche une distance différente d'un écran à l'autre.
 *
 * @returns {[number, number]} [latitude, longitude]
 */
export function useUserPosition() {
  const userLocation = useMakerStore((s) => s.userLocation)
  const latitude = useAuthStore((s) => s.profile?.latitude)
  const longitude = useAuthStore((s) => s.profile?.longitude)
  if (userLocation) return userLocation
  if (latitude && longitude) return [latitude, longitude]
  return TOULOUSE
}
