import { Link } from 'react-router-dom'
import { CATEGORY_COLORS, CATEGORY_ICONS, CATEGORY_LABELS, DEFAULT_CATEGORY_COLOR } from '../../lib/categoryIcons'
import { PinIcon } from './icons'
import FavoriteButton from '../ui/FavoriteButton'
import { timeAgo, rewardPills } from '../../lib/publicWishFormat'

export function WishVisual({ wish, iconSize = 46, className = '', src }) {
  const image = src || wish.images[0]
  const Icon = CATEGORY_ICONS[wish.slug]
  const theme = CATEGORY_COLORS[wish.slug] || DEFAULT_CATEGORY_COLOR
  return (
    <span className={`pv-pic ${className}`} style={{ background: image ? '#F0F0F5' : theme.grad }}>
      {image
        ? <img src={image} alt="" loading="lazy" decoding="async" />
        : <>{Icon && <Icon size={iconSize} stroke={1.8} />}<span>{CATEGORY_LABELS[wish.slug]}</span></>}
    </span>
  )
}

export function RewardPills({ wish }) {
  return rewardPills(wish).map((p) => (
    <span key={p.label} className="pv-pill" style={{ background: p.bg, color: p.color }}>{p.label}</span>
  ))
}

/**
 * Carte d'un vœu sur le site. La bulle montre la distance, ou la ville tant qu'on
 * ne sait pas d'où part la personne. Cœur des favoris pour une personne connectée.
 */
export default function PublicWishCard({ wish, distance }) {
  const place = distance || wish.ville
  return (
    <div className="pv-item">
      <Link className="pv-card" to={`/voeux/${wish.id}`}>
        <span className="pv-picwrap">
          <WishVisual wish={wish} />
          {place && <span className="pv-place"><PinIcon size={12} stroke={2.2} /><span>{place}</span></span>}
          {wish.urgent && <span className="pv-urgent">Urgent</span>}
        </span>
        <span className="pv-tx">
          <h3>{wish.titre}</h3>
          <span className="pv-desc">{wish.description}</span>
          <span className="pv-pills"><RewardPills wish={wish} /></span>
          <span className="pv-ft">
            <span className="pv-av" aria-hidden="true">{wish.pseudo[0].toUpperCase()}</span>
            <b>{wish.pseudo}</b>
            <span>{timeAgo(wish.created_at)}</span>
          </span>
        </span>
      </Link>
      <FavoriteButton wish={wish} size={18} />
    </div>
  )
}

export function WishCardSkeleton() {
  return <span className="pv-card pv-skel" aria-hidden="true"><span className="pv-pic" /><span className="pv-tx"><i /><i /><i /></span></span>
}
