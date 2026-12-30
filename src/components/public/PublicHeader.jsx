import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { consumePostAuthRedirect } from '../../lib/postAuthRedirect'
import useAuthStore from '../../store/authStore'
import useDesktop from '../../hooks/useDesktop'
import useMakeWish from '../../hooks/useMakeWish'
import { useNotifications } from '../../hooks/useNotifications'
import './public.css'

const on = ({ isActive }) => (isActive ? 'on' : '')

/** Menu d'une personne connectée, sur ordinateur (même ordre que dans l'app). */
function MemberNav({ makeWish }) {
  const { t } = useTranslation()
  const profile = useAuthStore((s) => s.profile)
  const { pathname } = useLocation()
  const { unreadMessagesCount: unread } = useNotifications()
  return (
    <nav className="pv-nav pv-member">
      <NavLink to="/wisher" className={on}>{t('desktop.mes_voeux')}</NavLink>
      <NavLink to="/voeux" className={({ isActive }) => on({ isActive: isActive || pathname.startsWith('/maker') })}>{t('desktop.les_voeux')}</NavLink>
      <NavLink to="/messages" className={on}>
        {t('messages.titre')}
        {unread > 0 && <span className="pv-badge">{unread > 9 ? '9+' : unread}</span>}
      </NavLink>
      <button type="button" className="pv-cta" onClick={makeWish}>{t('wisher.home.faire_voeu')}</button>
      <NavLink to="/profile" aria-label={t('desktop.profil')} className={({ isActive }) => `pv-me ${isActive ? 'on' : ''}`}>
        {profile?.avatar_url
          ? <img src={profile.avatar_url} alt="" />
          : <span>{profile?.prenom?.[0] || ''}{profile?.nom?.[0] || ''}</span>}
      </NavLink>
    </nav>
  )
}

/** En-tête commun aux pages publiques du site et à l'espace connecté sur ordinateur. */
export default function PublicHeader() {
  const user = useAuthStore((s) => s.user)
  const desktop = useDesktop()
  const { makeWish, modal } = useMakeWish()

  return (
    <>
      <header className="pv-header">
        <div className="pv-wrap">
          <Link className="pv-logo" to="/" state={{ home: true }}>
            <img src="/logo.png" alt="" width="32" height="31" />
            <span>Wish Maker</span>
          </Link>
          {user && desktop ? <MemberNav makeWish={makeWish} /> : (
            <nav className="pv-nav">
              {user
                ? <Link to="/maker">Mon espace</Link>
                : <NavLink to="/voeux" className={on}>Les vœux</NavLink>}
              {!user && <Link className="pv-login" to="/auth/login" onClick={() => consumePostAuthRedirect()}>Se connecter</Link>}
              <button type="button" className="pv-cta" onClick={makeWish}>Faire un vœu</button>
            </nav>
          )}
        </div>
      </header>
      {modal}
    </>
  )
}
