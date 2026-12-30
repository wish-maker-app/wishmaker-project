import { cardPills } from '../../lib/publicWishFormat'

const PILL = 'whitespace-nowrap rounded-full bg-white font-bold shadow-[0_1px_4px_rgba(26,26,46,0.18)]'

/**
 * Récompense d'un vœu, posée sur sa photo (parent en `relative`).
 * Grille : une seule bulle en haut à gauche, sur la ligne du cœur (« 40 € · Devis »).
 * `small` (carte sponsorisée) : en bas, sur une ligne ; ce qui ne tient pas reste caché.
 */
export default function CardPills({ wish, small = false }) {
  const pills = cardPills(wish)
  if (!pills.length) return null

  if (!small) {
    const both = pills.length > 1
    return (
      <div className="absolute top-2 left-2 right-[46px] h-[34px] flex items-center">
        <span
          className={`${PILL} h-[25px] leading-[25px] px-2.5 text-xs ${both ? 'max-[385px]:px-2 max-[385px]:text-[10px] max-[349px]:px-1.5 max-[349px]:text-[9px]' : 'max-[349px]:px-2 max-[349px]:text-[10px]'}`}
          style={{ color: pills[0].color }}
        >
          {both ? `${pills[0].label} · Devis` : pills[0].label}
        </span>
      </div>
    )
  }

  return (
    <div className="absolute inset-x-0 bottom-0 h-[31px] flex flex-wrap gap-x-[3px] gap-y-5 overflow-hidden pt-1 px-1.5">
      {pills.map((p) => (
        <span key={p.label} className={`${PILL} inline-flex items-center h-[21px] px-2 text-[10.5px]`} style={{ color: p.color }}>
          {p.label}
        </span>
      ))}
    </div>
  )
}
