import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import CategoryFallback from './CategoryFallback'
import { cardReward, rewardPills } from '../../lib/publicWishFormat'
import { displayName } from '../../lib/displayName'

const GLASS = 'flex items-center gap-1.5 h-10 px-3 max-[399px]:h-8 max-[399px]:px-2.5 max-[399px]:gap-1 max-[399px]:text-xs rounded-full whitespace-nowrap text-sm font-semibold text-white bg-white/15 border border-white/20 backdrop-blur-md'
// Écrans courts : icône de catégorie réduite et calée en haut, pour ne jamais passer sous le texte
const FALLBACK = 'absolute inset-0 !justify-start !pt-[22%] !gap-2 [&>span]:!text-[15px] [@media(max-height:760px)]:!pt-12 [@media(max-height:760px)]:!gap-1 [@media(max-height:760px)]:[&_svg]:!w-8 [@media(max-height:760px)]:[&_svg]:!h-8 [@media(max-height:760px)]:[&>span]:!text-xs [@media(max-height:600px)]:[&>*]:!hidden'

function Chevron({ down }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={down ? 'M6 9l6 6 6-6' : 'M6 15l6-6 6 6'} />
    </svg>
  )
}

/**
 * Carte du mode Swipe : la photo prend toute la carte, le texte est posé dessus.
 * « Voir plus » fait remonter le texte pour lire le vœu en entier.
 *
 * @param {React.ReactNode} avatar - avatar du membre (déjà dimensionné)
 * @param {string|null} dist - distance formatée
 * @param {string} date - ancienneté formatée
 */
export default function SwipeCard({ wish, avatar, dist, date, onSwipeRight, onSwipeLeft, isTop }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-15, 15])
  const opacityLeft = useTransform(x, [-150, -50, 0], [1, 0.5, 0])
  const opacityRight = useTransform(x, [0, 50, 150], [0, 0.5, 1])

  const coverUrl = wish.images?.[0]?.url || null
  const reward = cardReward(wish)
  const details = rewardPills(wish)
  const tags = wish.tags || []

  const [expanded, setExpanded] = useState(false)
  const [fullHeight, setFullHeight] = useState(0)
  const [overflows, setOverflows] = useState(false)
  const descRef = useRef(null)

  // Hauteur réelle du texte ; re-mesurée si la largeur change ou quand la police charge
  useLayoutEffect(() => {
    const el = descRef.current
    if (!el) return
    const measure = () => {
      setFullHeight(el.scrollHeight)
      setOverflows(el.scrollHeight > parseFloat(getComputedStyle(el.parentElement).lineHeight) * (window.innerHeight <= 760 ? 1 : 2) + 1)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [wish.description])

  const hasMore = overflows || tags.length > 0 || details.length > 1

  function handleDragEnd(_, info) {
    if (info.offset.x > 120) onSwipeRight()
    else if (info.offset.x < -120) onSwipeLeft()
  }

  return (
    <motion.div
      style={{ x, rotate, transformOrigin: 'bottom center' }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={handleDragEnd}
      initial={{ scale: isTop ? 1 : 0.95, y: isTop ? 0 : 10, opacity: isTop ? 1 : 0.7 }}
      animate={{ scale: isTop ? 1 : 0.95, y: isTop ? 0 : 10, opacity: isTop ? 1 : 0.7 }}
      exit={{ x: 300, opacity: 0, transition: { duration: 0.3 } }}
      className="absolute inset-0 flex flex-col justify-end bg-[#1A1A2E] rounded-[24px] overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.12)] cursor-grab active:cursor-grabbing"
    >
      {/* Photo, ou couleur et icône de la catégorie */}
      {coverUrl ? (
        <img src={coverUrl} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <CategoryFallback slug={wish.category_slug} iconSize={84} showLabel className={`${FALLBACK} [&>*]:transition-opacity ${expanded ? '[&>*]:opacity-0' : ''}`} />
      )}

      {/* Dégradé sombre : garde le texte lisible sur n'importe quelle photo */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: coverUrl
          ? 'linear-gradient(to top, rgba(12,10,30,.92) 0%, rgba(12,10,30,.8) 28%, rgba(12,10,30,.52) 45%, rgba(12,10,30,.12) 62%, rgba(12,10,30,0) 74%)'
          : 'linear-gradient(to top, rgba(12,10,30,.52) 0%, rgba(12,10,30,.36) 25%, rgba(12,10,30,.14) 48%, rgba(12,10,30,.04) 62%, rgba(12,10,30,0) 76%)',
      }} />
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${expanded ? 'opacity-100' : 'opacity-0'}`}
        style={{ background: 'linear-gradient(to top, rgba(12,10,30,.9) 0%, rgba(12,10,30,.82) 60%, rgba(12,10,30,.45) 100%)' }}
      />

      {/* Couleur pendant le geste */}
      {isTop && (
        <>
          <motion.div style={{ opacity: opacityRight }} className="absolute inset-0 z-10 bg-green-500/25 pointer-events-none" />
          <motion.div style={{ opacity: opacityLeft }} className="absolute inset-0 z-10 bg-red-500/25 pointer-events-none" />
        </>
      )}

      {/* Avatar + pseudo + type de compte */}
      <div className="absolute top-3 left-3 max-w-[70%] flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-full pr-2.5 pl-0.5 py-0.5">
        {avatar}
        <span className="text-white text-[11px] font-medium truncate">
          {displayName(wish.wisher)} · {wish.wisher?.type_compte === 'pro' ? 'Professionnel' : 'Particulier'}
        </span>
      </div>
      {wish.is_urgent && (
        <span className="absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-full"
          style={{ background: '#FFF4E0', color: '#F59E0B' }}>
          URGENT
        </span>
      )}

      {/* Texte — un vœu très long défile dans la carte, sous la pastille du haut */}
      <div className="relative flex flex-col min-h-0 max-h-[calc(100%-52px)] p-4 text-white">
        <div className={expanded ? 'min-h-0 overflow-y-auto overscroll-contain' : 'flex-shrink-0'}>
          <h3 className="font-extrabold text-[22px] max-[349px]:text-lg leading-tight max-[349px]:leading-tight tracking-[-0.01em] break-words mb-1.5">{wish.titre}</h3>

          {/* Replié : 2 lignes de description, 1 seule sur un écran court */}
          <div
            className="overflow-hidden text-sm leading-normal max-h-[3em] [@media(max-height:760px)]:max-h-[1.5em] transition-[max-height] duration-300 ease-out"
            style={expanded ? { maxHeight: fullHeight + 1 } : undefined}
          >
            <p ref={descRef} className={`text-white/85 break-words ${expanded ? '' : 'line-clamp-2 [@media(max-height:760px)]:line-clamp-1'}`}>{wish.description}</p>
          </div>

          {expanded && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {tags.map((tag) => (
                    <span key={tag} className="text-xs font-semibold border border-white/35 rounded-full px-2.5 py-1">{tag}</span>
                  ))}
                </div>
              )}
              {details.length > 1 && (
                <p className="text-[13px] text-white/85 mt-3">
                  Récompense : <b>{details[0].label}</b> · Prestation : <b>{details[1].label}</b>
                </p>
              )}
            </motion.div>
          )}
        </div>

        {hasMore && (
          <button
            type="button"
            aria-expanded={expanded}
            onPointerDownCapture={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v) }}
            className="self-start flex-shrink-0 flex items-center gap-1 -ml-2 px-2 pt-2 pb-1.5 text-[13px] font-bold"
          >
            {expanded ? 'Voir moins' : 'Voir plus'} <Chevron down={expanded} />
          </button>
        )}

        {/* Récompense, distance, date */}
        <div className="flex flex-wrap flex-shrink-0 gap-2 max-[399px]:gap-1.5 mt-2.5">
          {reward && (
            <span className="flex items-center h-10 px-4 max-[399px]:h-8 max-[399px]:px-3 max-[399px]:text-sm rounded-full whitespace-nowrap bg-white text-base font-extrabold" style={{ color: reward.color }}>
              {reward.label}
            </span>
          )}
          {dist && (
            <span className={GLASS}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
              {dist}
            </span>
          )}
          <span className={GLASS}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {date}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
