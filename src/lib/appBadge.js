import { Capacitor } from '@capacitor/core'

/**
 * Pastille (chiffre) sur l'icône de l'app native.
 *
 * Le serveur la fixe à chaque notification push (aps.badge) ; c'est ensuite à
 * l'app de la tenir à jour (messages lus) et de la remettre à zéro (déconnexion).
 * No-op sur le web.
 */
async function plugin() {
  if (!Capacitor.isNativePlatform()) return null
  try {
    const { Badge } = await import('@capawesome/capacitor-badge')
    return Badge
  } catch {
    return null
  }
}

export async function setAppBadge(count) {
  const Badge = await plugin()
  if (!Badge) return
  try {
    if (count > 0) await Badge.set({ count })
    else await Badge.clear()
  } catch { /* lanceur Android sans pastille, etc. → on ignore */ }
}

export async function clearAppBadge() {
  return setAppBadge(0)
}
