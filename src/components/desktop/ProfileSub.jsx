import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import useAuthStore from '../../store/authStore'
import useDesktop from '../../hooks/useDesktop'
import Header from '../layout/Header'
import { BackIcon } from '../public/icons'
import DeskPage from './DeskPage'

/** Sous-page du profil sur ordinateur : menu à gauche, contenu à droite. */
export function ProfileDesk({ children, modals, bare = false }) {
  const { t } = useTranslation()
  const pro = useAuthStore((s) => s.profile?.type_compte === 'pro')
  const items = [
    ['/profile/edit', t('profile.item_profil')],
    ['/profile/reviews', t('profile.reviews.titre')],
    ['/profile/favorites', t('profile.favorites.titre')],
    ...(pro ? [['/profile/pro-tags', 'Mes tags métier']] : []),
  ]
  return (
    <DeskPage modals={modals}>
      <div className="pv-wrap pv-body">
        <Link className="pv-back" to="/profile"><BackIcon size={16} stroke={2.4} />{t('profile.titre')}</Link>
        <h1 className="pv-title">{t('desktop.infos_perso')}</h1>
        <div className="pv-sub">
          <nav className="pv-panel">
            {items.map(([to, label]) => <NavLink key={to} to={to} replace className={({ isActive }) => (isActive ? 'on' : '')}>{label}</NavLink>)}
          </nav>
          <section className={bare ? '' : 'pv-panel'}>{children}</section>
        </div>
      </div>
    </DeskPage>
  )
}

/** Même contenu sur téléphone (en-tête avec retour) et sur ordinateur. */
export default function ProfileSub({ title, bg = 'bg-white', bare, children }) {
  const navigate = useNavigate()
  const desktop = useDesktop()
  if (desktop) return <ProfileDesk bare={bare}>{children}</ProfileDesk>
  return (
    <div className={`h-screen ${bg} flex flex-col`}>
      <Header title={title} onBack={() => navigate('/profile')} />
      {children}
    </div>
  )
}
