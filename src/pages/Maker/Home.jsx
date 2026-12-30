// Wish Maker v1.7
import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import toast from 'react-hot-toast'
import { MapContainer, TileLayer, Marker, Circle, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import BottomTabBar from '../../components/layout/BottomTabBar'
import SnapRow from '../../components/ui/SnapRow'
import useAuthStore from '../../store/authStore'
import { requireAccount } from '../../lib/guest'
import { isMobileWeb } from '../../lib/device'
import useMakerStore from '../../store/makerStore'
import { useWishes } from '../../hooks/useWishes'
import { useMessages } from '../../hooks/useMessages'
import { fuzzyCoordinates, FUZZY_RADIUS_METERS, distanceKm, distanceLabel } from '../../lib/geo'
import { useUserPosition } from '../../hooks/useUserPosition'
import FavoriteButton from '../../components/ui/FavoriteButton'
import { useFavorites } from '../../hooks/useFavorites'
import CategoryFallback from '../../components/ui/CategoryFallback'
import CardPills from '../../components/ui/CardPills'
import BottomSheet from '../../components/ui/BottomSheet'
import PullToRefresh from '../../components/ui/PullToRefresh'
import { useUserTagSubscriptions } from '../../hooks/useTags'
import { getCached, setCached } from '../../lib/wishesCache'
import { CATEGORY_COLORS, DEFAULT_CATEGORY_COLOR, getCategorySvgHtml } from '../../lib/categoryIcons'
import { subscribeResilient } from '../../lib/realtimeResilient'

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function createWishMarker(wish) {
  const cover = wish.images?.find((img) => img.is_cover) || wish.images?.[0]
  const rating = wish.wisher?.rating

  // Si une photo existe → on l'affiche, sinon fallback icône catégorie sur gradient signature
  let visual
  if (cover?.url) {
    visual = `<div style="width:48px;height:48px;border-radius:12px;background:#F5F5F7 center/cover no-repeat url('${cover.url}');border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.15);"></div>`
  } else {
    const theme = (wish.category_slug && CATEGORY_COLORS[wish.category_slug]) || DEFAULT_CATEGORY_COLOR
    const iconHtml = getCategorySvgHtml(wish.category_slug, { size: 26 })
    visual = `<div style="width:48px;height:48px;border-radius:12px;background:${theme.grad};display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.15);">${iconHtml}</div>`
  }

  return L.divIcon({
    className: '',
    iconSize: [56, 68],
    iconAnchor: [28, 68],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;">
        ${visual}
        <div style="display:flex;align-items:center;gap:2px;margin-top:2px;background:#fff;padding:2px 6px;border-radius:10px;box-shadow:0 1px 4px rgba(0,0,0,0.12);">
          <svg width="10" height="10" viewBox="0 0 12 12" fill="#F5C542"><path d="M6 1l1.35 2.74L10.5 4.27l-2.25 2.19.53 3.09L6 8.1l-2.78 1.45.53-3.09L1.5 4.27l3.15-.53L6 1z"/></svg>
          <span style="font-size:11px;font-weight:700;color:#1A1A2E;">${rating > 0 ? rating : '-'}</span>
        </div>
      </div>
    `,
  })
}

// Point bleu position utilisateur
const userLocationIcon = L.divIcon({
  className: '',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  html: `
    <div style="position:relative;width:20px;height:20px;">
      <div style="position:absolute;inset:0;border-radius:50%;background:rgba(91,107,245,0.2);animation:pulse-ring 1.5s ease-out infinite;"></div>
      <div style="position:absolute;top:4px;left:4px;width:12px;height:12px;border-radius:50%;background:#5B6BF5;border:2.5px solid white;box-shadow:0 1px 6px rgba(91,107,245,0.5);"></div>
    </div>
    <style>@keyframes pulse-ring{0%{transform:scale(1);opacity:1}100%{transform:scale(2.5);opacity:0}}</style>
  `,
})

// Force le map à se resize quand il est rendu
function MapResizer() {
  const map = useMap()
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 100)
  }, [map])
  return null
}

// Centre la carte sur la position passée
function MapCenterUpdater({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, map.getZoom())
  }, [center])
  return null
}

function SmallAvatar({ user, size = 28 }) {
  const initials = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`
  if (user.avatar_url) {
    return (
      <img
        src={user.avatar_url}
        alt={user.prenom}
        className="rounded-full object-cover flex-shrink-0"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div
      className="rounded-full flex items-center justify-center flex-shrink-0 font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.35, background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)' }}
    >
      {initials}
    </div>
  )
}

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso)) / 1000
  if (diff < 60)   return 'à l\'instant'
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`
  return `il y a ${Math.floor(diff / 86400)} j`
}

// ── Carte vœu grille 2 colonnes (style maquette) ──
function WishGridCard({ wish, onClick, userLat, userLng }) {
  const coverUrl = wish.images?.[0]?.url || null
  const dist = distanceLabel(userLat, userLng, wish.latitude, wish.longitude)

  // Titre et description se partagent 3 lignes : titre sur 1 ligne → 2 lignes
  // de description, titre sur 2 lignes → 1 seule.
  const titleRef = useRef(null)
  const [titleOnTwoLines, setTitleOnTwoLines] = useState(false)
  useLayoutEffect(() => {
    const el = titleRef.current
    if (!el) return
    const measure = () => {
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight)
      setTitleOnTwoLines(el.clientHeight > lineHeight * 1.5)
    }
    measure()
    // Re-mesure si la largeur change ou quand la police finit de charger
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [wish.titre])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      onClick={onClick}
      className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.06)] cursor-pointer flex flex-col min-w-0"
    >
      {/* Image + récompense + favori */}
      <div className="relative aspect-[4/3] bg-[#F0F0F5]">
        {coverUrl ? (
          // absolute : sinon Chrome agrandit la carte quand la photo est en portrait
          <img src={coverUrl} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <CategoryFallback slug={wish.category_slug} iconSize={34} showLabel />
        )}
        <div className="absolute top-2 right-2">
          <FavoriteButton wish={wish} variant="overlay" size={18} />
        </div>
        <CardPills wish={wish} />
      </div>

      {/* Contenu texte */}
      <div className="p-3 flex flex-col flex-1">
        <h3 ref={titleRef} className="font-bold text-[#1A1A2E] text-[13px] leading-snug line-clamp-2 break-words mb-1">{wish.titre}</h3>
        <p className={`text-[#8A8A9A] text-[11px] leading-relaxed break-words ${titleOnTwoLines ? 'line-clamp-1' : 'line-clamp-2'}`}>{wish.description}</p>

        {/* Distance + date — toujours en bas de la carte ; la date commence au même endroit sur chaque carte */}
        <div className="flex items-center gap-1.5 text-[11px] text-[#8A8A9A] mt-auto pt-2 whitespace-nowrap">
          {dist && (
            <span className="flex items-center gap-1 basis-[57%] shrink">
              <svg className="shrink-0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
              {dist}
            </span>
          )}
          <span className="flex items-center gap-1 shrink-0">
            <svg className={dist ? 'max-[349px]:hidden' : ''} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {timeAgo(wish.created_at)}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

// ── Carte sponsorisée (carrousel horizontal) ──
function SponsoredCard({ wish, onClick, userLat, userLng }) {
  const coverUrl = wish.images?.[0]?.url || null
  const dist = distanceLabel(userLat, userLng, wish.latitude, wish.longitude)

  return (
    <div
      onClick={onClick}
      className="flex-shrink-0 w-[300px] h-[160px] bg-white rounded-2xl overflow-hidden shadow-[0_2px_16px_rgba(0,0,0,0.08)] cursor-pointer flex snap-start"
      style={{ scrollSnapStop: 'always' }}
    >
      {/* Image côté gauche — avec capsule avatar/nom en overlay (cohérence DA) */}
      <div className="relative w-[120px] flex-shrink-0 bg-[#F0F0F5]">
        {coverUrl ? (
          <img src={coverUrl} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
        ) : (
          <CategoryFallback slug={wish.category_slug} iconSize={42} />
        )}
        {/* Capsule avatar + pseudo (identique aux autres cards) */}
        <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-black/30 backdrop-blur-sm rounded-full pr-2 pl-0.5 py-0.5 max-w-[calc(100%-12px)]">
          <SmallAvatar user={wish.wisher} size={18} />
          <span className="text-white text-[10px] font-medium truncate">
            {wish.wisher.prenom || wish.wisher.pseudo}
          </span>
        </div>
        <CardPills wish={wish} small />
      </div>
      {/* Contenu droite */}
      <div className="flex-1 p-2.5 flex flex-col justify-between min-w-0">
        <div>
          <h3 className="font-bold text-[#1A1A2E] text-sm leading-snug line-clamp-1">{wish.titre}</h3>
          <p className="text-[#8A8A9A] text-[11px] leading-snug line-clamp-3 mt-0.5">{wish.description}</p>
        </div>
        <div>
          <div className="flex items-center gap-1 text-[11px] text-[#5B6BF5] font-semibold mb-1.5">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#5B6BF5"/>
              <circle cx="12" cy="9" r="2.5" fill="white"/>
            </svg>
            {dist}
          </div>
          <button
            className="w-full h-7 rounded-full text-[11px] font-bold text-white"
            style={{ background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)' }}
          >
            Voir plus
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Fermer l'overlay quand on clique sur la carte ──
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: () => onMapClick(),
  })
  return null
}

// ── Overlay aperçu vœu (bottom sheet sur la carte) ──
function WishPreviewCard({ wish, userLat, userLng, onViewMore, onMessage }) {
  const coverUrl = wish.images?.[0]?.url || null
  const dist = distanceLabel(userLat, userLng, wish.latitude, wish.longitude)

  return (
    <div className="bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.12)] flex overflow-hidden">
      {/* Image gauche */}
      <div className="w-[110px] flex-shrink-0 bg-[#F0F0F5]">
        {coverUrl ? (
          <img src={coverUrl} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
        ) : (
          <CategoryFallback slug={wish.category_slug} iconSize={42} />
        )}
      </div>

      {/* Contenu droite */}
      <div className="flex-1 p-3.5 flex flex-col justify-between min-w-0">
        <div>
          <h3 className="font-bold text-[#1A1A2E] text-[15px] leading-snug mb-1 truncate">{wish.titre}</h3>
          <p className="text-[#8A8A9A] text-[11px] leading-relaxed line-clamp-3 mb-2.5">{wish.description}</p>
        </div>

        <div>
          {/* Avatar + prénom */}
          <div className="flex items-center gap-1.5 mb-1.5">
            <SmallAvatar user={wish.wisher} size={20} />
            <span className="text-xs font-semibold text-[#1A1A2E]">{wish.wisher.prenom || wish.wisher.pseudo}</span>
          </div>

          {/* Distance */}
          <div className="flex items-center gap-1 text-[11px] text-[#5B6BF5] font-semibold mb-1.5">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#5B6BF5"/>
              <circle cx="12" cy="9" r="2.5" fill="white"/>
            </svg>
            {dist}
          </div>

          {/* Badges récompense + prestation + mots-clés */}
          {(wish.type_recompense || wish.prestation_type || wish.tags?.length > 0) && (
            <div className="flex items-center gap-1 flex-wrap mb-2">
              {wish.type_recompense && (
                <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={wish.type_recompense === 'argent'
                    ? { background: '#ECFDF5', color: '#059669' }
                    : { background: '#EFF6FF', color: '#3B82F6' }
                  }>
                  {wish.type_recompense === 'argent'
                    ? `${wish.montant_recompense ? wish.montant_recompense + '€' : 'Argent'}`
                    : 'Bon procédé'}
                </span>
              )}
              {wish.prestation_type === 'devis' && (
                <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ background: '#F3E8FF', color: '#7C3AED' }}>
                  Sur devis
                </span>
              )}
              {wish.prestation_type === 'budget' && wish.prestation_montant && (
                <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ background: '#F3E8FF', color: '#7C3AED' }}>
                  Budget {wish.prestation_montant}€
                </span>
              )}
              {/* Mots-clés (max 3 pour ne pas surcharger) */}
              {(wish.tags || []).slice(0, 3).map((tag) => (
                <span key={tag} className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: '#EEF0FF', color: '#5B6BF5' }}>
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Boutons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onViewMore}
              className="flex-1 h-9 rounded-full text-xs font-bold text-white"
              style={{ background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)' }}
            >
              Voir plus
            </button>
            <button
              onClick={onMessage}
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 border border-[#E0E0E0]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z"
                  stroke="#5B6BF5" strokeWidth="2" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SwipeCard({ wish, userLat, userLng, onSwipeRight, onSwipeLeft, isTop }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-15, 15])
  const opacityLeft = useTransform(x, [-150, -50, 0], [1, 0.5, 0])
  const opacityRight = useTransform(x, [0, 50, 150], [0, 0.5, 1])

  const coverUrl = wish.images?.[0]?.url || null
  const dist = distanceLabel(userLat, userLng, wish.latitude, wish.longitude)

  const [descExpanded, setDescExpanded] = useState(false)
  const [descOverflows, setDescOverflows] = useState(false)
  const descRef = useRef(null)

  useEffect(() => {
    const el = descRef.current
    if (!el) return
    setDescExpanded(false)
    setDescOverflows(el.scrollHeight > el.clientHeight + 1)
  }, [wish?.description])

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
      className="absolute inset-0 flex flex-col bg-white rounded-[24px] overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.12)] cursor-grab active:cursor-grabbing"
    >
      {/* Overlays swipe — couleur seule */}
      {isTop && (
        <>
          <motion.div style={{ opacity: opacityRight }}
            className="absolute inset-0 z-10 bg-green-500/20 rounded-[24px] pointer-events-none" />
          <motion.div style={{ opacity: opacityLeft }}
            className="absolute inset-0 z-10 bg-red-500/20 rounded-[24px] pointer-events-none" />
        </>
      )}

      {/* Image — prend toute la place laissée par le texte (30 % minimum) */}
      <div className="relative flex-1 basis-0 bg-[#F0F0F5]" style={{ minHeight: '30%' }}>
        {coverUrl ? (
          <img src={coverUrl} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <CategoryFallback slug={wish.category_slug} iconSize={72} showLabel className="absolute inset-0" />
        )}
        {/* Avatar + prénom + type de compte en overlay */}
        <div className="absolute top-3 left-3 max-w-[70%] flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-full pr-2.5 pl-0.5 py-0.5">
          <SmallAvatar user={wish.wisher} size={24} />
          <span className="text-white text-[11px] font-medium truncate">
            {wish.wisher.prenom || wish.wisher.pseudo} · {wish.wisher.type_compte === 'pro' ? 'Professionnel' : 'Particulier'}
          </span>
        </div>
        {wish.is_urgent && (
          <span className="absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-full"
            style={{ background: '#FFF4E0', color: '#F59E0B' }}>
            URGENT
          </span>
        )}
      </div>

      {/* Contenu — titre toujours en entier, description sur 2 lignes. Une fois
          dépliée, la description défile dans la carte si elle ne tient pas. */}
      <div className="p-4 flex flex-col min-h-0">
        <h3 className="font-extrabold text-[#1A1A2E] text-lg leading-snug break-words mb-1.5 flex-shrink-0">{wish.titre}</h3>
        <div className={`relative ${descExpanded ? 'min-h-0 overflow-y-auto' : 'flex-shrink-0'}`}>
          <p
            ref={descRef}
            className="text-[#8A8A9A] text-[13px] leading-normal break-words overflow-hidden"
            style={descExpanded ? undefined : { maxHeight: '3em' }}
          >{wish.description}</p>
          {descOverflows && (
            <button
              onPointerDownCapture={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); setDescExpanded((v) => !v) }}
              className={`text-[13px] leading-normal font-bold text-[#5B6BF5] ${descExpanded ? '' : 'absolute right-0 bottom-0 pl-9'}`}
              // Fondu blanc : évite de couper net un mot sous « Voir plus »
              style={descExpanded ? undefined : { background: 'linear-gradient(to right, rgba(255,255,255,0), #fff 30px)' }}
            >
              {descExpanded ? 'Voir moins' : '… Voir plus'}
            </button>
          )}
        </div>

        {/* Distance + date à gauche, récompense / prestation à droite */}
        <div className="flex items-center justify-between flex-wrap gap-x-3 gap-y-2 mt-3 flex-shrink-0">
          <div className="flex items-center gap-1 text-[13px] text-[#8A8A9A]">
            {dist && (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#5B6BF5"/>
                  <circle cx="12" cy="9" r="2.5" fill="white"/>
                </svg>
                <span className="text-[#5B6BF5] font-semibold">{dist}</span>
                <span>·</span>
              </>
            )}
            <span>{timeAgo(wish.created_at)}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap ml-auto">
            {wish.type_recompense && (
              <span className="text-sm font-bold px-3 py-1 rounded-full whitespace-nowrap"
                style={wish.type_recompense === 'argent'
                  ? { background: '#ECFDF5', color: '#059669' }
                  : { background: '#EFF6FF', color: '#3B82F6' }
                }>
                {wish.type_recompense === 'argent'
                  ? `${wish.montant_recompense ? wish.montant_recompense + ' €' : 'Argent'}`
                  : 'Bon procédé'}
              </span>
            )}
            {wish.prestation_type === 'devis' && (
              <span className="text-sm font-bold px-3 py-1 rounded-full whitespace-nowrap"
                style={{ background: '#F3E8FF', color: '#7C3AED' }}>
                Sur devis
              </span>
            )}
            {wish.prestation_type === 'budget' && wish.prestation_montant && (
              <span className="text-sm font-bold px-3 py-1 rounded-full whitespace-nowrap"
                style={{ background: '#F3E8FF', color: '#7C3AED' }}>
                Budget {wish.prestation_montant} €
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function MakerHome() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const [view, setView] = useState(searchParams.get('view') || 'liste')
  const [favoritesMode, setFavoritesMode] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedWish, setSelectedWish] = useState(null)
  const [swipeIndex, setSwipeIndex] = useState(0)
  const [sponsoredActive, setSponsoredActive] = useState(0) // pastille active du carrousel sponsorisés/urgents
  const [skippedIds, setSkippedIds] = useState(new Set())
  const [acceptedWish, setAcceptedWish] = useState(null)
  const [acceptMessage, setAcceptMessage] = useState('')
  const profile = useAuthStore((s) => s.profile)
  const authTick = useAuthStore((s) => s.authTick)
  const sortBy = useMakerStore((s) => s.sortBy)
  const maxDistance = useMakerStore((s) => s.maxDistance)
  const selectedTagIds = useMakerStore((s) => s.selectedTagIds)
  const { getAvailableWishes, loading } = useWishes()
  const { favoriteIds } = useFavorites()
  const { tagIds: subscribedTagIds } = useUserTagSubscriptions()
  const isProMaker = profile?.type_compte === 'pro'
  const { createConversation, sendMessage } = useMessages()
  // Hydratation depuis le cache → pas d'écran vide quand l'user revient sur la page
  const [wishes, setWishes] = useState(() => getCached('available_wishes')?.value || [])
  const userLocation = useMakerStore((s) => s.userLocation)
  const setUserLocation = useMakerStore((s) => s.setUserLocation)
  const mapRef = useRef(null)

  // Géolocalisation passive (économie batterie + perf UI) :
  //  - enableHighAccuracy: false → précision ~10-50m, suffit largement pour
  //    calculer la distance à des vœux affichés en km.
  //  - maximumAge: 60000 → on accepte un fix de moins d'1 min sans re-déclencher
  //    le GPS.
  //  - On ne met à jour le state QUE si l'user a bougé de > 50m, sinon on
  //    déclenche un re-render complet (carte + toutes les cards) pour rien.
  useEffect(() => {
    if (!navigator.geolocation) return
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const next = [pos.coords.latitude, pos.coords.longitude]
        setUserLocation((prev) => {
          if (!prev) return next
          // distanceKm() retourne des km → 0.05 = 50m
          if (distanceKm(prev[0], prev[1], next[0], next[1]) < 0.05) return prev
          return next
        })
      },
      () => {},
      { enableHighAccuracy: false, maximumAge: 60000 }
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [setUserLocation])

  const [loadError, setLoadError] = useState(null)
  // booting : premier chargement SANS cache → on affiche un spinner au lieu d'un
  // faux "aucun vœu" tant que la session n'est pas prête / la 1re requête pas finie.
  const [booting, setBooting] = useState(() => !getCached('available_wishes'))

  // Dedup anti "deuxième vague" : evite les fetchs en double declenches quasi
  // simultanement (fetch au mount + bump authTick de useAuth + focus/visibility
  // + rafales realtime). inFlightRef = une requete est en cours ; lastFetchTsRef
  // = horodatage du dernier fetch. On skip si une requete tourne deja, ou si la
  // derniere date de moins de 1.5s (sauf force=true). Sûr car la query attend
  // deja getSession() en interne → la 1re requete a toujours une session valide.
  const inFlightRef = useRef(false)
  const inFlightPromiseRef = useRef(null)
  const lastFetchTsRef = useRef(0)
  // Retry planifié après échec : au réveil PWA, l'échec arrive pendant que la
  // connexion/session se rétablissent — sans replanification, l'écran restait
  // vide/périmé jusqu'à un improbable événement externe (= « il faut tuer l'app »).
  const retryTimerRef = useRef(null)
  const retryCountRef = useRef(0)

  const refetchWishes = useCallback(function refetchFn(force = false, isRetry = false) {
    // Déclenchement EXTERNE (mount/authTick/visibility/realtime/PTR) → budget
    // de retries réapprovisionné. Sans ça le plafond était cumulé à vie du
    // mount : un seul réveil offline épuisait les 3 retries pour toujours.
    if (!isRetry) retryCountRef.current = 0
    // Un pull-to-refresh (force) pendant un fetch en vol ATTEND ce fetch au
    // lieu d'être un no-op silencieux (le spinner du PTR ne reflétait rien).
    if (inFlightRef.current) return force ? inFlightPromiseRef.current : undefined
    if (!force && Date.now() - lastFetchTsRef.current < 1500) return
    if (retryTimerRef.current) { clearTimeout(retryTimerRef.current); retryTimerRef.current = null }
    inFlightRef.current = true
    // return : le pull-to-refresh (et tout appelant) peut await la fin du fetch.
    const p = getAvailableWishes()
      .then((w) => {
        if (unmountedRef.current) return
        retryCountRef.current = 0
        setWishes(w)
        // Cache TOUJOURS mis à jour, y compris avec [] : depuis que
        // getAvailableWishes lève NO_SESSION avant toute requête anonyme, un []
        // est AUTHENTIQUE (l'ancienne garde anti-[] ressuscitait des vœux
        // supprimés/expirés via la réhydratation).
        setCached('available_wishes', w)
        setLoadError(null)
        setBooting(false)
        // Cooldown 1.5s uniquement apres succes (un echec doit pouvoir retry)
        lastFetchTsRef.current = Date.now()
      })
      .catch((err) => {
        // Composant démonté → ni setState ni replanification (sinon chaîne de
        // retries zombie après navigation).
        if (unmountedRef.current) return
        const noSession = err?.message === 'NO_SESSION'
        const cached = getCached('available_wishes')?.value
        // Si on a déjà du cache affiché → échec SILENCIEUX (philosophie
        // cache-first : on ne dérange pas l'user pour un refresh en fond qui
        // timeout, typique au réveil/connexion lente). Le contenu reste à
        // l'écran, le prochain refetch/realtime resynchronisera. PAS de toast.
        if (cached) {
          // RÉHYDRATE l'affichage si l'état est vide (un état vidé n'était
          // jamais re-rempli depuis le cache).
          setWishes((prev) => (prev && prev.length > 0 ? prev : cached))
          console.warn('[MakerHome] refresh en fond échoué, cache conservé:', err?.message)
          setBooting(false)
        } else if (noSession) {
          // Session pas encore prête (cold start) → NI erreur NI toast : on reste
          // en "chargement" (spinner). Le bump authTick (useAuth, dès que la
          // session est validée) relance le fetch → la liste se peuple seule.
          console.warn('[MakerHome] session pas prête, retry planifié')
        } else {
          // Vraie erreur (réseau/timeout) sans cache → écran d'erreur + retry.
          console.error('[MakerHome] getAvailableWishes:', err)
          setLoadError(err?.message || 'Erreur de chargement')
          toast.error('Erreur de chargement des vœux')
          setBooting(false)
        }
        // Retry qui n'abandonne JAMAIS tant que la page est visible : 2s/5s/15s
        // puis toutes les 30s (le backend peut avoir des trous de plusieurs
        // minutes — un budget fini laissait un écran mort). Le compteur est
        // remis à zéro à chaque déclenchement externe et à chaque succès.
        if (!retryTimerRef.current) {
          const delay = [2000, 5000, 15000][retryCountRef.current] ?? 30000
          retryCountRef.current += 1
          retryTimerRef.current = setTimeout(() => {
            retryTimerRef.current = null
            if (!unmountedRef.current && document.visibilityState === 'visible') refetchFn(true, true)
          }, delay)
        }
      })
      .finally(() => {
        inFlightRef.current = false
        inFlightPromiseRef.current = null
      })
    inFlightPromiseRef.current = p
    return p
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Cleanup à l'unmount : timer de retry + flag (un rejet de fetch arrivant
  // APRÈS l'unmount ne doit plus replanifier de retries zombies).
  const unmountedRef = useRef(false)
  useEffect(() => {
    unmountedRef.current = false // l'effet est rejoué en développement (StrictMode)
    return () => {
      unmountedRef.current = true
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
    }
  }, [])

  useEffect(() => {
    refetchWishes()
  }, [authTick, refetchWishes])

  // Refetch quand l'app repasse au premier plan. visibilitychange suffit
  // ('focus' faisait doublon → 2 fetchs au retour d'onglet). Le dedup de
  // refetchWishes absorbe de toute façon les triggers concurrents.
  useEffect(() => {
    function onVisibility() {
      if (document.visibilityState === 'visible') refetchWishes()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [refetchWishes])

  // Realtime : nouveau wish publié / modifié / supprimé → refetch silencieux.
  // Souscription auto-réparante : recréée toute seule si le canal meurt en
  // arrière-plan (PWA), avec refetch de rattrapage à chaque re-jointe.
  useEffect(() => {
    const sub = subscribeResilient({
      topic: 'maker-wishes-feed',
      label: 'MakerHome',
      build: (ch) => ch.on('postgres_changes',
        { event: '*', schema: 'public', table: 'wishes' },
        () => { refetchWishes() }
      ),
      // Rattrapage NON forcé : le cooldown 1.5s absorbe le doublon avec le
      // refetch visibility/authTick du réveil (qui couvre déjà le trou), tout
      // en laissant passer le rattrapage quand la re-jointe arrive plus tard.
      onResubscribed: () => { refetchWishes() },
    })
    return () => sub.dispose()
  }, [refetchWishes])

  // Note : polling 30s supprimé. Le Realtime + le refetch on-focus/visibility
  // suffisent largement. Le Realtime push instantanément les INSERTs/UPDATEs
  // des wishes via WebSocket, donc le polling était une dépense réseau pour
  // un gain ~zéro (et provoquait un re-render lourd toutes les 30s).

  // Position : géoloc temps réel > profil > fallback Toulouse.
  // Mémoïsé pour éviter une nouvelle ref [lat,lng] à chaque render (qui
  // invaliderait les useMemo en aval).
  const [centerLat, centerLng] = useUserPosition()
  const center = useMemo(() => [centerLat, centerLng], [centerLat, centerLng])

  // ⚡️ Tous les filtres/tris ci-dessous sont mémoïsés.
  // Avant : recalculés à CHAQUE render (frappe search, tick GPS, etc.)
  // → blocage UI dès >100 wishes. Maintenant : recalculés seulement quand
  // une de leurs dépendances change.

  const textFiltered = useMemo(() => {
    if (!search) return wishes
    const q = search.toLowerCase()
    return wishes.filter((w) =>
      w.titre.toLowerCase().includes(q) ||
      w.description.toLowerCase().includes(q) ||
      (w.tags || []).some((tag) => tag.toLowerCase().includes(q))
    )
  }, [wishes, search])

  const distanceFiltered = useMemo(() => {
    if (maxDistance >= 100) return textFiltered
    return textFiltered.filter((w) => {
      if (!w.latitude || !w.longitude) return true
      return distanceKm(center[0], center[1], w.latitude, w.longitude) <= maxDistance
    })
  }, [textFiltered, maxDistance, center])

  const categoryFiltered = useMemo(() => {
    if (selectedTagIds.length === 0) return distanceFiltered
    return distanceFiltered.filter((w) => (w.tag_ids || []).some((tid) => selectedTagIds.includes(tid)))
  }, [distanceFiltered, selectedTagIds])

  const filtered = useMemo(() => {
    if (isProMaker && subscribedTagIds.length > 0) {
      return categoryFiltered.filter((w) =>
        (w.tag_ids || []).some((tagId) => subscribedTagIds.includes(tagId))
      )
    }
    return categoryFiltered
  }, [categoryFiltered, isProMaker, subscribedTagIds])

  const afterFavorites = useMemo(() => (
    favoritesMode ? filtered.filter((w) => favoriteIds.has(w.id)) : filtered
  ), [filtered, favoritesMode, favoriteIds])

  const sponsored = useMemo(() => (
    favoritesMode
      ? []
      : afterFavorites.filter((w) => w.is_sponsored || (w.is_urgent && w.urgent_until && new Date(w.urgent_until) > Date.now()))
  ), [afterFavorites, favoritesMode])

  const nonSponsored = useMemo(() => {
    return [...afterFavorites]
      .filter((w) => favoritesMode || (!w.is_sponsored && !(w.is_urgent && w.urgent_until && new Date(w.urgent_until) > Date.now())))
      .sort((a, b) => {
        if (sortBy === 'urgent') {
          const aU = a.is_urgent && a.urgent_until && new Date(a.urgent_until) > Date.now()
          const bU = b.is_urgent && b.urgent_until && new Date(b.urgent_until) > Date.now()
          if (aU && !bU) return -1
          if (!aU && bU) return 1
        }
        if (sortBy === 'distance') {
          const dA = distanceKm(center[0], center[1], a.latitude, a.longitude)
          const dB = distanceKm(center[0], center[1], b.latitude, b.longitude)
          return dA - dB
        }
        if (sortBy === 'recent') {
          return new Date(b.created_at) - new Date(a.created_at)
        }
        const aUrgent = a.is_urgent && a.urgent_until && new Date(a.urgent_until) > Date.now()
        const bUrgent = b.is_urgent && b.urgent_until && new Date(b.urgent_until) > Date.now()
        if (aUrgent && !bUrgent) return -1
        if (!aUrgent && bUrgent) return 1
        return 0
      })
  }, [afterFavorites, favoritesMode, sortBy, center])

  // Vœux pour le mode swipe : exclure ses propres vœux + les refusés, max 30km
  const swipeWishes = useMemo(() => (
    filtered.filter((w) => {
      if (w.wisher_id === profile?.id || skippedIds.has(w.id)) return false
      if (w.latitude && w.longitude) {
        return distanceKm(center[0], center[1], w.latitude, w.longitude) <= 30
      }
      return true
    })
  ), [filtered, profile?.id, skippedIds, center])

  function handleSwipeAccept(wish) {
    if (requireAccount(navigate, `/maker/wish/${wish.id}`)) return
    setAcceptedWish(wish)
    setAcceptMessage('')
    setSkippedIds((prev) => new Set(prev).add(wish.id))
  }

  function handleSwipeSkip(wishId) {
    setSkippedIds((prev) => new Set(prev).add(wishId))
    setSwipeIndex((prev) => prev + 1)
  }

  async function handleSendAcceptMessage() {
    try {
      const convId = await createConversation(acceptedWish.id, acceptedWish.wisher_id)
      if (acceptMessage.trim()) {
        await sendMessage(convId, acceptMessage.trim())
      }
      toast.success('Vœu accepté ! 🎉')
      setAcceptedWish(null)
      setAcceptMessage('')
    } catch (err) {
      console.error(err)
      toast.error('Erreur lors de la mise en relation')
    }
  }

  function handleCancelAccept() {
    if (acceptedWish) {
      setSkippedIds((prev) => {
        const next = new Set(prev)
        next.delete(acceptedWish.id)
        return next
      })
    }
    setAcceptedWish(null)
    setAcceptMessage('')
  }

  return (
    <div className="h-screen bg-white flex flex-col relative overflow-hidden">

      {/* Search bar + toggle — toujours au-dessus */}
      <div className="relative z-[500] px-4 pt-4 pb-2 flex-shrink-0 pointer-events-none">
        {/* Search + favoris — désactivé en mode Swipe */}
        <div className={`flex items-center gap-2 mb-3 transition-opacity ${view === 'swipe' ? 'opacity-40 pointer-events-none' : 'pointer-events-auto'}`}>
          {/* Barre de recherche avec filtre intégré */}
          <div className="relative flex-1 flex items-center">
            <svg className="absolute left-4" width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="#8A8A9A" strokeWidth="2"/>
              <path d="M21 21l-3.5-3.5" stroke="#8A8A9A" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={view === 'swipe' ? t('maker.search.disabled', 'Recherche non disponible') : t('common.rechercher')}
              disabled={view === 'swipe'}
              className="w-full h-12 bg-white border border-[#E8E8E8] rounded-full pl-10 pr-12 text-sm text-[#1A1A2E] placeholder-[#B0B0B0] outline-none shadow-sm disabled:cursor-not-allowed"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <button className="relative p-1" onClick={() => navigate(`/maker/filters?from=${view}`)} disabled={view === 'swipe'}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M4 6h16M8 12h8M11 18h2" stroke="#1A1A2E" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                {(sortBy || maxDistance !== 100) && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {(sortBy ? 1 : 0) + (maxDistance !== 100 ? 1 : 0)}
                  </span>
                )}
              </button>
            </div>
          </div>
          {/* Bouton favoris séparé */}
          <motion.button
            onClick={() => {
              if (isMobileWeb && requireAccount(navigate, '/maker')) return
              setFavoritesMode((v) => !v)
            }}
            disabled={view === 'swipe'}
            whileTap={{ scale: 1.1 }}
            className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-all border border-[#E8E8E8] shadow-sm bg-white"
          >
            <svg width="20" height="20" viewBox="0 0 24 24"
              fill={favoritesMode ? '#EF4444' : 'none'}
              stroke={favoritesMode ? '#EF4444' : '#8A8A9A'}
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </motion.button>
        </div>

        {/* Toggle Liste / Carte / Swipe */}
        <div className="flex bg-white rounded-full p-1 shadow-sm border border-[#F0F0F0] pointer-events-auto">
          {['liste', 'carte', 'swipe'].map((v) => (
            <button
              key={v}
              onClick={() => {
                // Site sur téléphone, sans compte : le Swipe propose l'application
                if (v === 'swipe' && isMobileWeb && requireAccount(navigate, '/maker?view=swipe')) return
                setView(v)
                if (v === 'swipe') setSwipeIndex(0)
              }}
              className="flex-1 h-10 rounded-full text-sm font-semibold transition-all"
              style={view === v
                ? { background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)', color: '#fff' }
                : { color: '#8A8A9A' }}
            >
              {v === 'liste' ? t('maker.home.tab_liste') : v === 'carte' ? t('maker.home.tab_carte') : t('maker.home.tab_swipe')}
            </button>
          ))}
        </div>
      </div>

      {/* Contenu — prend toute la hauteur */}
      <div className="flex-1 relative z-0 overflow-hidden">
        {view === 'carte' ? (  /* VUE CARTE */
          <>
            <MapContainer
              center={center}
              zoom={14}
              scrollWheelZoom
              style={{ width: '100%', height: '100%' }}
              zoomControl={false}
              ref={mapRef}
            >
              <MapResizer />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
                url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png?api_key=807a4d35-91c2-44be-87d1-ae533ada8f56"
              />
              <MapClickHandler onMapClick={() => setSelectedWish(null)} />
              {/* Point bleu position utilisateur */}
              {userLocation && (
                <>
                  <Circle center={userLocation} radius={60} pathOptions={{ color: '#5B6BF5', fillColor: '#5B6BF5', fillOpacity: 0.08, weight: 0 }} />
                  <Marker position={userLocation} icon={userLocationIcon} zIndexOffset={1000} />
                </>
              )}
              {filtered.map((wish) => {
                const [fLat, fLng] = fuzzyCoordinates(wish.latitude, wish.longitude, wish.id)
                return (
                  <Marker
                    key={wish.id}
                    position={[fLat, fLng]}
                    icon={createWishMarker(wish)}
                    eventHandlers={{ click: () => setSelectedWish(wish) }}
                  />
                )
              })}
            </MapContainer>

            {/* Bouton recentrer sur moi */}
            <button
              onClick={() => {
                if (userLocation && mapRef.current) {
                  mapRef.current.setView(userLocation, 15, { animate: true })
                } else if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition((pos) => {
                    const loc = [pos.coords.latitude, pos.coords.longitude]
                    setUserLocation(loc)
                    mapRef.current?.setView(loc, 15, { animate: true })
                  })
                }
              }}
              className="absolute z-[500] w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center border border-[#E8E8E8] active:scale-95 transition-transform"
              style={{ bottom: 100, right: '1.25rem' }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" fill="#5B6BF5"/>
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="#5B6BF5" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="12" cy="12" r="8" stroke="#5B6BF5" strokeWidth="1.5" fill="none"/>
              </svg>
            </button>

            {/* Overlay aperçu vœu */}
            <AnimatePresence>
              {selectedWish && (
                <motion.div
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '100%', opacity: 0 }}
                  transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                  className="absolute bottom-24 left-4 right-4 z-[600]"
                >
                  <WishPreviewCard
                    wish={selectedWish}
                    userLat={center[0]}
                    userLng={center[1]}
                    onViewMore={() => navigate(`/maker/wish/${selectedWish.id}?from=${view}`)}
                    onMessage={() => navigate(`/maker/wish/${selectedWish.id}?from=${view}`)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : view === 'liste' ? (
          <PullToRefresh
            className="h-full bg-[#F7F8FC]"
            contentClassName="px-4 pt-2 pb-24"
            onRefresh={() => refetchWishes(true)}
          >
            {/* Section sponsorisés */}
            {sponsored.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-[#1A1A2E] text-base">Vœux sponsorisés</h2>
                  {sponsored.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      {sponsored.map((_, i) => (
                        <div
                          key={i}
                          className="h-1.5 rounded-full transition-all duration-200"
                          style={{
                            width: i === sponsoredActive ? 16 : 6,
                            background: i === sponsoredActive ? '#5B6BF5' : '#D0D0D0',
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <SnapRow
                  className="flex gap-3 pb-2 -mx-4 px-4"
                  onActiveChange={setSponsoredActive}
                >
                  {sponsored.map((wish) => (
                    <SponsoredCard
                      key={wish.id}
                      wish={wish}
                      onClick={() => navigate(`/maker/wish/${wish.id}?from=${view}`)}
                      userLat={center[0]}
                      userLng={center[1]}
                    />
                  ))}
                </SnapRow>
              </div>
            )}

            {/* Section vœux trouvés / favoris */}
            <h2 className="font-bold text-[#1A1A2E] text-base mb-3">
              {favoritesMode ? t('profile.item_favoris') : t('maker.home.voeux_trouves')} ({nonSponsored.length})
            </h2>

            <AnimatePresence mode="popLayout">
              {nonSponsored.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {nonSponsored.map((wish) => (
                    <WishGridCard
                      key={wish.id}
                      wish={wish}
                      onClick={() => navigate(`/maker/wish/${wish.id}?from=${view}`)}
                      userLat={center[0]}
                      userLng={center[1]}
                    />
                  ))}
                </div>
              ) : loadError ? (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-16 gap-3 px-6 text-center"
                >
                  <p className="text-[#1A1A2E] font-bold text-sm">Erreur de chargement</p>
                  <p className="text-[#8A8A9A] text-xs">Vérifie ta connexion et réessaie</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-3 h-9 px-4 rounded-full text-white font-bold text-xs"
                    style={{ background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)' }}
                  >
                    Réessayer
                  </button>
                </motion.div>
              ) : favoritesMode ? (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-20 gap-3 px-6 text-center"
                >
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#E0E0E0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  <p className="text-[#1A1A2E] font-bold text-sm">{t('maker.home.aucun_favori')}</p>
                  <p className="text-[#8A8A9A] text-xs max-w-[260px]">{t('maker.home.aucun_favori_sub', "Appuyez sur ♡ sur un vœu pour l'ajouter à vos favoris")}</p>
                </motion.div>
              ) : booting ? (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-20"
                >
                  <div className="w-8 h-8 rounded-full border-4 border-[#5B6BF5] border-t-transparent animate-spin" />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-16 gap-3"
                >
                  <p className="text-[#1A1A2E] font-bold text-sm">{t('maker.home.aucun_voeu')}</p>
                  <p className="text-[#8A8A9A] text-xs">{t('maker.home.aucun_voeu_sub')}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </PullToRefresh>
        ) : view === 'swipe' ? (
          <div className="h-full flex flex-col items-center justify-center px-5 pt-4 bg-[#F7F8FC] swipe-above-tabbar">
            {swipeWishes.length > 0 ? (
              <div className="w-full max-w-sm flex-1 min-h-0 flex flex-col items-center justify-center">
                {/* Pile de cartes — occupe toute la hauteur entre les onglets et les
                    boutons (cartes en absolute inset-0). Plafond pour les grands écrans. */}
                <div className="relative w-full flex-1 min-h-0 max-h-[640px]">
                  <AnimatePresence>
                    {swipeWishes.slice(0, 2).reverse().map((wish, i, arr) => (
                      <SwipeCard
                        key={wish.id}
                        wish={wish}
                        userLat={center[0]}
                        userLng={center[1]}
                        isTop={i === arr.length - 1}
                        onSwipeRight={() => handleSwipeAccept(wish)}
                        onSwipeLeft={() => handleSwipeSkip(wish.id)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
                {/* Boutons d'action — sous la carte, au-dessus de la barre d'onglets
                    (dégagée par .swipe-above-tabbar). */}
                <div className="flex items-center gap-8 mt-6 flex-shrink-0">
                  <button
                    onClick={() => { if (swipeWishes[0]) handleSwipeSkip(swipeWishes[0].id) }}
                    className="w-16 h-16 rounded-full bg-white border-2 border-red-400 flex items-center justify-center shadow-lg active:scale-95 transition-transform"
                  >
                    <span className="text-red-500 text-2xl font-bold">✕</span>
                  </button>
                  <button
                    onClick={() => { if (swipeWishes[0]) handleSwipeAccept(swipeWishes[0]) }}
                    className="w-16 h-16 rounded-full bg-white border-2 border-green-400 flex items-center justify-center shadow-lg active:scale-95 transition-transform"
                  >
                    <span className="text-green-500 text-2xl font-bold">✓</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <span className="text-5xl">🌟</span>
                <p className="text-[#1A1A2E] font-bold text-sm">Plus de vœux disponibles</p>
                <p className="text-[#8A8A9A] text-xs text-center">Reviens plus tard pour découvrir de nouveaux vœux !</p>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Modal message après acceptation swipe */}
      <BottomSheet open={!!acceptedWish} onClose={handleCancelAccept}>
        {acceptedWish && (
          <>
            <h2 className="text-lg font-bold text-[#1A1A2E] mb-1">Vous souhaitez réaliser ce vœu !</h2>
            <p className="text-sm text-[#8A8A9A] mb-4">
              Envoyez un message à <span className="font-semibold text-[#5B6BF5]">
                {acceptedWish.wisher?.pseudo || acceptedWish.wisher?.prenom}
              </span> pour vous présenter.
            </p>
            <p className="text-xs font-semibold text-[#1A1A2E] mb-2">{acceptedWish.titre}</p>
            <textarea
              value={acceptMessage}
              onChange={(e) => setAcceptMessage(e.target.value)}
              placeholder={t('maker.home.msg_placeholder')}
              rows={4}
              className="w-full bg-[#F7F8FC] rounded-2xl px-4 py-3 text-sm text-[#1A1A2E] outline-none resize-none mb-4"
            />
            <button
              onClick={handleSendAcceptMessage}
              className="w-full h-12 rounded-full text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)' }}
            >
              {acceptMessage.trim() ? 'Envoyer le message' : 'Envoyer un message'}
            </button>
            <button
              onClick={handleCancelAccept}
              className="w-full mt-3 h-10 rounded-full border border-[#E0E0E0] text-sm text-[#8A8A9A] font-semibold"
            >
              Annuler
            </button>
          </>
        )}
      </BottomSheet>

      <BottomTabBar />
    </div>
  )
}
