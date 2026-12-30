import toast from 'react-hot-toast'
import useAuthStore from '../store/authStore'
import useAppPromptStore from '../store/appPromptStore'
import { isMobileWeb } from './device'
import { setPostAuthRedirect } from './postAuthRedirect'

/**
 * Mode visiteur : sans compte, on peut parcourir le fil, la carte et le détail
 * des vœux (règle App Store 5.1.1(v) : pas d'inscription obligatoire pour ce
 * qui ne dépend pas d'un compte). Le compte n'est demandé qu'au moment d'agir
 * (proposer son aide, écrire, signaler, publier…).
 */
export function isGuest() {
  return !useAuthStore.getState().user
}

/**
 * Envoie vers l'inscription en mémorisant où revenir ensuite (`returnTo`).
 * Sur le site ouvert depuis un téléphone, propose d'abord l'application.
 * Retourne true si l'action doit être interrompue (visiteur sans compte).
 */
export function requireAccount(navigate, returnTo) {
  if (!isGuest()) return false
  if (isMobileWeb) {
    useAppPromptStore.getState().show(returnTo)
    return true
  }
  setPostAuthRedirect(returnTo)
  toast('Créez un compte gratuit pour continuer', { icon: '✨' })
  navigate('/auth')
  return true
}
