import PublicFooter from '../public/PublicFooter'

/**
 * AuthShell : wrapper sobre pour toutes les pages /auth/*.
 *
 * Inspiration : Notion / Linear login. Fond blanc uniforme partout,
 * pas de panneau lateral, pas d'effet boxe. Le formulaire est centre
 * horizontalement (max-w-[460px]) sur desktop, mobile-first preserve.
 *
 * Wrapper fixed inset-0 z-[1000] pour s'echapper du shell global #root
 * 430px (cf src/index.css). Sans ca, le formulaire serait coince dans
 * une bande de 430px avec un fond gris autour, ce qui fait "boxe".
 */
export default function AuthShell({ children }) {
  return (
    <div
      className="auth-shell fixed inset-0 z-[1000] overflow-y-auto bg-white"
      style={{
        width: '100vw',
        maxWidth: '100vw',
        // fixed inset-0 échappe au #root : on réintègre la safe-area ici pour
        // que le header (retour + titre) passe sous la barre de statut et que
        // le contenu ne touche pas la barre gestuelle. env()=0 sur le web.
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {children}
      <PublicFooter className="hidden lg:flex" />
    </div>
  )
}
