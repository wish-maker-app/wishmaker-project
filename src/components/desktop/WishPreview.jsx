import { useTranslation } from 'react-i18next'
import CategoryFallback from '../ui/CategoryFallback'
import { useCatalog } from '../../hooks/useTags'
import { rewardPills } from '../../lib/publicWishFormat'
import { WishVisual } from '../public/PublicWishCard'
import { PinIcon } from '../public/icons'

/** « Ce que les Makers verront » : la carte du vœu, à jour pendant la saisie. */
export default function WishPreview({ wish, photo, urgent = false, showReward = true }) {
  const { t } = useTranslation()
  const { categories } = useCatalog()
  const slug = categories.find((c) => c.id === wish.category_id)?.slug
  return (
    <aside className="pv-live">
      <p>{t('desktop.apercu')}</p>
      <div className="pv-card">
        <span className="pv-picwrap">
          {photo || slug
            ? <WishVisual wish={{ slug, images: [] }} src={photo} />
            : <span className="pv-pic"><CategoryFallback /></span>}
          {wish.ville && <span className="pv-place"><PinIcon size={12} stroke={2.2} /><span>{wish.ville}</span></span>}
          {urgent && <span className="pv-urgent">Urgent</span>}
        </span>
        <div className="pv-tx">
          <h3>{wish.titre || t('wisher.create.titre_placeholder')}</h3>
          <p className="pv-desc">{wish.description || t('desktop.apercu_desc')}</p>
          {showReward && (
            <div className="pv-pills">
              {rewardPills(wish).map((p) => <span key={p.label} className="pv-pill" style={{ background: p.bg, color: p.color }}>{p.label}</span>)}
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
