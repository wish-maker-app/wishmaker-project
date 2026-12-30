import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import { usePublicFilters, usePublicWish } from '../../hooks/usePublicWishes'
import usePageMeta from '../../hooks/usePageMeta'
import { distanceLabel } from '../../lib/geo'
import { setPostAuthRedirect } from '../../lib/postAuthRedirect'
import { timeAgo } from '../../lib/publicWishFormat'
import PublicHeader from '../../components/public/PublicHeader'
import { RewardPills, WishVisual } from '../../components/public/PublicWishCard'
import StoreBadges from '../../components/public/StoreBadges'
import { BackIcon, ClockIcon, PinIcon } from '../../components/public/icons'
import '../../components/public/public.css'
import PublicFooter from '../../components/public/PublicFooter'

/**
 * Page publique d'un vœu (/voeux/:id), en lecture seule : pour répondre, il faut
 * un compte. Une personne connectée va directement sur la fiche complète.
 */
export default function Voeu() {
  const { id } = useParams()
  const user = useAuthStore((s) => s.user)
  if (user) return <Navigate to={`/maker/wish/${id}`} replace />
  return <VoeuContent key={id} id={id} />
}

function VoeuContent({ id }) {
  const navigate = useNavigate()
  const wish = usePublicWish(id)
  const city = usePublicFilters((s) => s.city)
  const [photo, setPhoto] = useState(0)
  usePageMeta(
    wish ? `${wish.titre} | Wish Maker` : null,
    wish ? (wish.description || '').slice(0, 155) : null,
  )

  function goAuth(path) {
    setPostAuthRedirect(`/maker/wish/${id}`)
    navigate(path)
  }

  const open = wish?.statut === 'en_attente' && new Date(wish.expires_at) > new Date()
  const distance = wish && city ? distanceLabel(city.lat, city.lng, wish.latitude, wish.longitude) : null

  return (
    <div className="pv-page public-fixed-page">
      <PublicHeader />
      <main>
        <div className="pv-wrap">
          <Link className="pv-back" to="/voeux"><BackIcon size={16} stroke={2.4} />Tous les vœux</Link>

          {wish === undefined && (
            <div className="pv-det" aria-busy="true"><span className="pv-skel"><span className="pv-pic" /></span></div>
          )}

          {wish === null && (
            <div className="pv-empty">
              <b>Ce vœu n'est plus disponible</b>
              Il a peut-être été réalisé ou retiré.
              <div><Link className="pv-cta" to="/voeux">Voir les autres vœux</Link></div>
            </div>
          )}

          {wish && (
            <div className="pv-det">
              <article>
                <WishVisual wish={wish} src={wish.images[photo]} iconSize={92} />
                {wish.images.length > 1 && (
                  <div className="pv-thumbs">
                    {wish.images.map((url, i) => (
                      <button key={url} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === photo} onClick={() => setPhoto(i)}>
                        <img src={url} alt="" />
                      </button>
                    ))}
                  </div>
                )}
                <h1>{wish.titre}</h1>
                <div className="pv-info">
                  {wish.ville && <span><PinIcon size={16} />{wish.ville}{distance && `, à ${distance}`}</span>}
                  <span><ClockIcon size={16} />{timeAgo(wish.created_at)}</span>
                </div>
                <div className="pv-pills"><RewardPills wish={wish} /></div>
                <p className="pv-text">{wish.description}</p>
              </article>

              <aside>
                <div className="pv-who">
                  <span className="pv-av" aria-hidden="true">{wish.pseudo[0].toUpperCase()}</span>
                  <span><b>{wish.pseudo}</b><small>a fait ce vœu</small></span>
                </div>
                <div className="pv-box">
                  {open ? (
                    <>
                      <h2>Envie de réaliser ce vœu ?</h2>
                      <p>Créez un compte gratuit pour répondre à {wish.pseudo}.</p>
                      <button type="button" className="pv-cta" onClick={() => goAuth('/auth')}>Créer un compte gratuit</button>
                      <button type="button" className="pv-link" onClick={() => goAuth('/auth/login')}>J'ai déjà un compte</button>
                    </>
                  ) : (
                    <>
                      <h2>{wish.statut === 'realise' ? 'Ce vœu a été réalisé' : "Ce vœu n'est plus ouvert"}</h2>
                      <p>D'autres vœux attendent un Maker près de chez vous.</p>
                      <Link className="pv-cta" to="/voeux">Voir les autres vœux</Link>
                    </>
                  )}
                  <StoreBadges />
                </div>
              </aside>
            </div>
          )}
        </div>
        <PublicFooter />
      </main>
    </div>
  )
}
