import { CATEGORY_ICONS, CATEGORY_COLORS, CATEGORY_LABELS, DEFAULT_CATEGORY_COLOR } from '../../lib/categoryIcons'

/**
 * Affichage de fallback quand un vœu n'a pas de photo.
 * Affiche l'icône SVG de la catégorie sur fond gradient signature.
 *
 * @param {string} slug - slug de la catégorie ('exauce', 'divertis', ...)
 * @param {number} iconSize - taille de l'icône en px (default 48)
 * @param {boolean} showLabel - affiche le nom de la catégorie sous l'icône ; le bloc
 *   est alors légèrement descendu pour laisser la place aux pastilles du haut
 * @param {string} className - classes optionnelles pour l'overlay
 */
export default function CategoryFallback({ slug, iconSize = 48, showLabel = false, className = '' }) {
  const Icon = slug ? CATEGORY_ICONS[slug] : null
  const label = showLabel && slug ? CATEGORY_LABELS[slug] : null
  const theme = (slug && CATEGORY_COLORS[slug]) || DEFAULT_CATEGORY_COLOR

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center ${label ? 'gap-1 pt-4' : ''} ${className}`}
      style={{ background: theme.grad }}
    >
      {Icon ? (
        <div style={{ color: '#fff' }}>
          <Icon size={iconSize} stroke={2} />
        </div>
      ) : (
        <span className="text-white text-2xl">✨</span>
      )}
      {label && <span className="text-white text-xs font-semibold leading-none">{label}</span>}
    </div>
  )
}
