import { cardPills } from '../../lib/publicWishFormat'

/**
 * Récompense d'un vœu, posée en bas de sa photo (parent en `relative`).
 * Toujours sur une ligne : ce qui ne tient pas passe à la ligne et reste caché.
 */
export default function CardPills({ wish, small = false }) {
  const pills = cardPills(wish)
  if (!pills.length) return null
  return (
    <div className={`absolute inset-x-0 bottom-0 flex flex-wrap gap-y-5 overflow-hidden pt-1 ${small ? 'h-[31px] gap-x-[3px] px-1.5' : 'h-[37px] gap-x-1 px-2'}`}>
      {pills.map((p) => (
        <span
          key={p.label}
          className={`inline-flex items-center whitespace-nowrap rounded-full bg-white font-bold shadow-[0_1px_4px_rgba(26,26,46,0.18)] ${small ? 'h-[21px] px-2 text-[10.5px]' : 'h-[25px] px-2.5 text-xs'}`}
          style={{ color: p.color }}
        >
          {p.label}
        </span>
      ))}
    </div>
  )
}
