import { lazy, Suspense, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import useAppPromptStore from '../store/appPromptStore'
import { isMobileWeb } from '../lib/device'
import { setPostAuthRedirect } from '../lib/postAuthRedirect'

// Chargé seulement si besoin : il embarque le formulaire de paiement.
const WishPackModal = lazy(() => import('../components/ui/WishPackModal'))

/**
 * Action « Faire un vœu » du site.
 * Sans compte : fenêtre d'inscription (sur téléphone : fenêtre de l'application). Quota épuisé : achat d'un pack.
 * `modal` est à placer dans la page, hors de l'en-tête.
 */
export default function useMakeWish() {
  const navigate = useNavigate()
  const dialog = useRef(null)
  const [packOpen, setPackOpen] = useState(false)
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)

  function makeWish() {
    if (!user && isMobileWeb) { useAppPromptStore.getState().show('/wisher'); return }
    if (!user) { dialog.current?.showModal(); return }
    const left = Math.max(0, 3 - (profile?.monthly_free_used || 0)) + (profile?.pack_slots || 0)
    if (left > 0) navigate('/wisher/create')
    else setPackOpen(true)
  }

  function goAuth(path) {
    setPostAuthRedirect('/wisher')
    navigate(path)
  }

  const modal = user ? (packOpen && (
    <Suspense fallback={null}>
      <WishPackModal open onClose={() => setPackOpen(false)} onSuccess={() => setPackOpen(false)} />
    </Suspense>
  )) : (
    <dialog ref={dialog} className="pv-dialog" aria-labelledby="pv-dialog-title"
      onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}>
      <div className="pv-box">
        <h2 id="pv-dialog-title">Faire un vœu</h2>
        <p>Créez un compte gratuit pour publier votre vœu. Vous avez 3 vœux gratuits chaque mois.</p>
        <button type="button" className="pv-cta" onClick={() => goAuth('/auth')}>Créer un compte gratuit</button>
        <button type="button" className="pv-link" onClick={() => goAuth('/auth/login')}>J'ai déjà un compte</button>
      </div>
    </dialog>
  )

  return { makeWish, modal }
}
