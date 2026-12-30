import EmailVerifyBanner from '../ui/EmailVerifyBanner'
import PublicFooter from '../public/PublicFooter'
import PublicHeader from '../public/PublicHeader'

/** Page de l'espace connecté sur ordinateur. `modals` : fenêtres de la page. */
export default function DeskPage({ children, modals }) {
  return (
    <div className="pv-page pv-desk">
      <EmailVerifyBanner />
      <PublicHeader />
      <main>{children}<PublicFooter /></main>
      {modals}
    </div>
  )
}
