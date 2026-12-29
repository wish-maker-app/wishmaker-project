export function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso)) / 1000
  if (diff < 60) return "À l'instant"
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`
  const days = Math.floor(diff / 86400)
  return `Il y a ${days} jour${days > 1 ? 's' : ''}`
}

const euros = (n) => `${Number(n).toLocaleString('fr-FR')} €`

/** Pastilles de récompense / prestation, mêmes règles que dans l'app. */
export function rewardPills(w) {
  const pills = []
  if (w.type_recompense === 'argent') {
    pills.push({ label: w.montant_recompense ? euros(w.montant_recompense) : 'Argent', bg: '#E3FAF0', color: '#04704E' })
  } else if (w.type_recompense) {
    pills.push({ label: 'Bon procédé', bg: '#E8F1FF', color: '#1D56C9' })
  }
  if (w.prestation_type === 'devis') pills.push({ label: 'Sur devis', bg: '#F3E8FF', color: '#6D28D9' })
  if (w.prestation_type === 'budget' && w.prestation_montant) {
    pills.push({ label: `Budget ${euros(w.prestation_montant)}`, bg: '#F3E8FF', color: '#6D28D9' })
  }
  return pills
}

/** Texte comparable : sans accents ni majuscules, même nombre de caractères. */
export const fold = (s) => (s || '').normalize('NFC').split('')
  .map((c) => c.normalize('NFD')[0]).join('').toLowerCase()

/** Pour la recherche : « voeu » doit aussi trouver « vœu ». */
export const searchable = (s) => fold(s).replace(/œ/g, 'oe').replace(/æ/g, 'ae')
