import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'

/**
 * Liens wishmaker.fr ouverts par l'application installée (Universal Links sur
 * iPhone, App Links sur Android). Le site déclare l'app dans /.well-known.
 */
const HOSTS = ['www.wishmaker.fr', 'wishmaker.fr']
let pending = null // lien reçu au démarrage, lu une seule fois par RouteResolver

/** Écran de l'app correspondant à une adresse du site (null = écran d'accueil). */
export function appPathFor(url) {
  try {
    const { protocol, hostname, pathname } = new URL(url)
    if (protocol !== 'https:' || !HOSTS.includes(hostname)) return null
    const wish = pathname.match(/^\/(?:voeux|w|maker\/wish)\/([\w-]+)\/?$/)
    if (wish) return `/maker/wish/${wish[1]}`
    return /^\/voeux\/?$/.test(pathname) ? '/maker' : null
  } catch {
    return null
  }
}

export function takeAppLink() {
  const path = pending
  pending = null
  return path
}

export function listenAppLinks(router) {
  if (!Capacitor.isNativePlatform()) return
  const open = (url) => {
    const path = appPathFor(url)
    if (!path) return
    // Au démarrage, RouteResolver vérifie d'abord la session puis suit le lien.
    if (router.state.location.pathname === '/') pending = path
    else if (router.state.location.pathname !== path) router.navigate(path)
  }
  App.addListener('appUrlOpen', ({ url }) => open(url))
  App.getLaunchUrl().then((launch) => {
    if (launch?.url && router.state.location.pathname === '/') open(launch.url)
  }).catch(() => {})
}
