import { useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import { setPostAuthRedirect } from '../../lib/postAuthRedirect'
import './public.css'

/** En-tête commun aux pages publiques du site (accueil, vœux). */
export default function PublicHeader() {
  const navigate = useNavigate()
  const dialog = useRef(null)
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)

  function makeWish() {
    if (!user) { dialog.current?.showModal(); return }
    // Quota épuisé → espace Wisher, où l'on peut prendre un pack.
    const left = Math.max(0, 3 - (profile?.monthly_free_used || 0)) + (profile?.pack_slots || 0)
    navigate(left > 0 ? '/wisher/create' : '/wisher')
  }

  function goAuth(path) {
    setPostAuthRedirect('/wisher/create')
    navigate(path)
  }

  return (
    <>
      <header className="pv-header">
        <div className="pv-wrap">
          <Link className="pv-logo" to={user ? '/voeux' : '/'}>
            <img src="/logo.png" alt="" width="32" height="31" />
            <span>Wish Maker</span>
          </Link>
          <nav className="pv-nav">
            <NavLink to="/voeux" className={({ isActive }) => (isActive ? 'on' : '')}>Les vœux</NavLink>
            {user
              ? <Link className="pv-login" to="/maker">Mon espace</Link>
              : <Link className="pv-login" to="/auth/login">Se connecter</Link>}
            <button type="button" className="pv-cta" onClick={makeWish}>Faire un vœu</button>
          </nav>
        </div>
      </header>

      <dialog ref={dialog} className="pv-dialog" aria-labelledby="pv-dialog-title"
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}>
        <div className="pv-box">
          <h2 id="pv-dialog-title">Faire un vœu</h2>
          <p>Créez un compte gratuit pour publier votre vœu. Vous avez 3 vœux gratuits chaque mois.</p>
          <button type="button" className="pv-cta" onClick={() => goAuth('/auth')}>Créer un compte gratuit</button>
          <button type="button" className="pv-link" onClick={() => goAuth('/auth/login')}>J'ai déjà un compte</button>
        </div>
      </dialog>
    </>
  )
}
