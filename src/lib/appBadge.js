import { Capacitor } from '@capacitor/core'
import { Badge } from '@capawesome/capacitor-badge'

/**
 * Pastille (chiffre) sur l'icône de l'app native.
 *
 * Le serveur la fixe à chaque notification push (aps.badge) ; c'est ensuite à
 * l'app de la tenir à jour (messages lus) et de la remettre à zéro (déconnexion).
 * No-op sur le web.
 *
 * NB : import statique. Un plugin Capacitor ne doit jamais être RETOURNÉ par
 * une fonction async (le proxy est traité comme un thenable → l'appel ne se
 * résout jamais).
 */
export async function setAppBadge(count) {
  if (!Capacitor.isNativePlatform()) return
  try {
    if (count > 0) await Badge.set({ count })
    else await Badge.clear()
  } catch { /* lanceur Android sans pastille, etc. → on ignore */ }
}

export async function clearAppBadge() {
  return setAppBadge(0)
}
