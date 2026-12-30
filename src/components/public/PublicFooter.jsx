import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import './public.css'

const LINKS = [
  ['/support', 'Support'],
  ['/mentions-legales', 'Mentions légales'],
  ['/cgu', 'CGU'],
  ['/cgv', 'CGV'],
  ['/privacy', 'Confidentialité'],
]

/** Bas de page du site (sur téléphone : accueil seulement). À placer en dernier dans la zone qui défile. */
export default function PublicFooter({ className = '' }) {
  return (
    <footer className={`pv-footer ${className}`}>
      <div>
        <div>
          <Link to="/" state={{ home: true }}><img src="/logo.png" alt="" width="20" height="20" /><b>Wish Maker</b></Link>
          <i>·</i>Wish Maker SAS
        </div>
        <nav aria-label="Informations">
          {LINKS.map(([to, label]) => <Fragment key={to}><Link to={to}>{label}</Link><i>·</i></Fragment>)}
          <a href="mailto:wm@wishmaker.fr">wm@wishmaker.fr</a>
        </nav>
      </div>
    </footer>
  )
}
