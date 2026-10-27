import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'
import { openExternal } from './openExternal'
import { clearAppBadge } from './appBadge'

/**
 * Initialisation native (Capacitor) — barre de statut, etc.
 *
 * ⚠️ Ne s'exécute QUE dans l'app native (iOS/Android). Sur le web/PWA,
 * `Capacitor.isNativePlatform()` renvoie false → on sort immédiatement, donc
 * AUCUN impact sur le site Vercel / la PWA (le code n'est même pas atteint).
 *
 * Le clavier (resize: native) et le splash screen sont configurés dans
 * capacitor.config.json — pas besoin de code ici pour eux.
 */
export async function initNative() {
  if (!Capacitor.isNativePlatform()) return
  const platform = Capacitor.getPlatform()

  // Marqueur fiable "app native" sur <html> → permet au CSS de gérer la
  // safe-area du BAS (barre gestuelle Android en edge-to-edge / home indicator
  // iOS) sans dépendre de `display-mode: standalone` (peu fiable en WebView).
  document.documentElement.classList.add('capacitor-native', `platform-${platform}`)

  // Pastille de l'icône : remise à zéro au lancement. Une fois connecté, la
  // barre d'onglets la recale sur les messages non lus du compte.
  clearAppBadge().catch(() => {})

  // Géolocalisation : on remplace navigator.geolocation (API web de la WebView)
  // par le plugin Capacitor, qui demande l'autorisation système au nom de l'app.
  // iOS : évite une 2e demande au nom de « localhost ». Android : l'API web ne
  // demandait jamais l'autorisation → position toujours refusée.
  // Même interface → aucun écran à modifier.
  installNativeGeolocation()

  // Barre de statut : contenu SOMBRE (l'app est sur fond clair).
  // NB: dans @capacitor/status-bar, Style.Light = texte sombre pour fond clair.
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar')
    await StatusBar.setStyle({ style: Style.Light })
    if (platform === 'android') {
      // Empêche le contenu de passer SOUS la barre de statut + fond cohérent.
      await StatusBar.setOverlaysWebView({ overlay: false })
      await StatusBar.setBackgroundColor({ color: '#FFFFFF' })
    }
  } catch { /* plugin indisponible → on ignore silencieusement */ }

  // Clavier iOS : barre « Terminé » au-dessus du clavier (pour le fermer) et
  // champ actif ramené au centre de l'écran quand le clavier s'ouvre.
  if (platform === 'ios') {
    try {
      const { Keyboard } = await import('@capacitor/keyboard')
      await Keyboard.setAccessoryBarVisible({ isVisible: true })
      Keyboard.addListener('keyboardDidShow', () => {
        const el = document.activeElement
        if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
          el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        }
      })
    } catch { /* plugin indisponible → on ignore */ }
  }

  // Liens externes : un lien vers un site tiers ouvert DANS la WebView piège
  // l'utilisateur (motif de rejet App Store). On intercepte les liens http(s)
  // d'origine externe → navigateur in-app (openExternal). Les liens internes
  // (routes SPA) et les schémas mailto/tel passent normalement (gérés par l'OS).
  document.addEventListener('click', (e) => {
    const a = e.target?.closest?.('a')
    if (!a || !a.href) return
    let url
    try { url = new URL(a.href) } catch { return }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return
    if (url.origin === window.location.origin) return
    e.preventDefault()
    openExternal(a.href)
  })

  // Bouton retour Android : revient à l'écran précédent au lieu de fermer l'app.
  // Sur l'accueil (plus d'historique) → minimise l'app (retour à l'écran d'accueil
  // du téléphone, comportement Android standard).
  if (platform === 'android') {
    try {
      const { App } = await import('@capacitor/app')
      App.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) {
          window.history.back()
        } else {
          App.minimizeApp()
        }
      })
    } catch { /* plugin indisponible → on ignore */ }
  }
}

/**
 * navigator.geolocation → plugin @capacitor/geolocation (même interface que
 * l'API web : getCurrentPosition / watchPosition / clearWatch).
 */
function installNativeGeolocation() {
  const toPosition = (p) => ({ coords: p.coords, timestamp: p.timestamp })
  const toError = (e) => {
    const msg = e?.message || ''
    return { code: /denied|permission|refus/i.test(msg) ? 1 : 2, message: msg, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }
  }
  const toOptions = (o = {}) => ({
    enableHighAccuracy: !!o.enableHighAccuracy,
    timeout: o.timeout ?? 15000,
    maximumAge: o.maximumAge ?? 0,
  })
  const watches = new Map() // id renvoyé à l'appelant → id du plugin
  let nextId = 0

  const geolocation = {
    getCurrentPosition(onSuccess, onError, options) {
      Geolocation.getCurrentPosition(toOptions(options))
        .then((p) => onSuccess(toPosition(p)), (e) => onError?.(toError(e)))
    },
    watchPosition(onSuccess, onError, options) {
      const id = ++nextId
      watches.set(id, null)
      Geolocation.watchPosition(toOptions(options), (p, e) => {
        if (e) onError?.(toError(e))
        else if (p) onSuccess(toPosition(p))
      }).then((pluginId) => {
        // clearWatch appelé avant que le plugin ait répondu → on arrête tout de suite
        if (watches.has(id)) watches.set(id, pluginId)
        else Geolocation.clearWatch({ id: pluginId })
      })
      return id
    },
    clearWatch(id) {
      const pluginId = watches.get(id)
      watches.delete(id)
      if (pluginId) Geolocation.clearWatch({ id: pluginId })
    },
  }
  try {
    Object.defineProperty(navigator, 'geolocation', { value: geolocation, configurable: true })
  } catch { /* lecture seule sur ce moteur → on garde l'API web */ }
}
