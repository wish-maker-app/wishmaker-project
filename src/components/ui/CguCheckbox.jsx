import { Capacitor } from '@capacitor/core'
import { openExternal } from '../../lib/openExternal'
import { publicBaseUrl } from '../../lib/shareWish'

/**
 * Case d'acceptation CGU / CGV / confidentialité. Partagée par l'inscription
 * e-mail et par la création de compte via Google ou Apple.
 */
const LINK_CLASS = 'text-[#5B6BF5] font-medium hover:underline'

function LegalLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}
      onClick={(e) => {
        e.stopPropagation()
        // App native : /cgu pointe sur localhost, impossible à ouvrir hors de la
        // WebView → page publique dans le navigateur in-app (saisie conservée).
        if (Capacitor.isNativePlatform()) {
          e.preventDefault()
          openExternal(`${publicBaseUrl()}${href}`)
        }
      }}>{children}</a>
  )
}

export default function CguCheckbox({ checked, onChange }) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 mt-0.5 rounded accent-[#5B6BF5] flex-shrink-0"
      />
      <span className="text-[12px] text-[#8A8A9A] leading-relaxed">
        J'accepte les <LegalLink href="/cgu">CGU</LegalLink>, les{' '}
        <LegalLink href="/cgv">CGV</LegalLink> et la{' '}
        <LegalLink href="/privacy">politique de confidentialité</LegalLink>
      </span>
    </label>
  )
}
