/**
 * Étapes de configuration du compte après inscription (prénom/nom → pseudo →
 * localisation). Partagé par le routeur, le RouteResolver et l'écran de connexion.
 */

/** Compte créé / connecté avec « Se connecter avec Apple » ? */
export function isAppleUser(user) {
  const meta = user?.app_metadata
  return meta?.provider === 'apple' || (meta?.providers || []).includes('apple')
}

/**
 * Prochaine étape de configuration à faire, ou null si tout est renseigné.
 *
 * Connexion Apple : Apple fournit déjà le nom (ou l'utilisateur a choisi de ne
 * pas le partager) → on ne le redemande JAMAIS (règle App Store 4 — Sign in with
 * Apple). L'écran prénom/nom est sauté ; le pseudo sert alors de nom affiché.
 */
export function nextSetupStep(profile, user) {
  if (!profile) return '/setup/profil'
  if (!isAppleUser(user) && (!profile.prenom || !profile.nom)) return '/setup/profil'
  if (!profile.pseudo) return '/setup/pseudo'
  if (!profile.ville) return '/setup/localisation'
  return null
}
