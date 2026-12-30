import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { fetchMyProfile } from '../lib/userProfile'
import { requestPushPermission, getNotifPermission } from '../lib/pushNotifications'
import useAuthStore from '../store/authStore'
import { isSuspendedActive } from '../lib/suspension'
import { Capacitor } from '@capacitor/core'
import Landing from './Public/Landing'
import { consumePostAuthRedirect } from '../lib/postAuthRedirect'
import { takeAppLink } from '../lib/appLinks'
import { retryPendingPlayPurchases } from '../lib/playBilling'
import { nextSetupStep } from '../lib/setupSteps'

/**
 * Point d'entrée `/` — résout silencieusement la destination selon la session.
 *
 * Remplace l'ancien Splash screen. Sur une web app / PWA, un écran logo 2s
 * est une friction inutile à chaque chargement. Ici on affiche juste un
 * spinner discret (souvent invisible tant c'est rapide).
 *
 * Logique :
 *  - Pas de session      → /onboarding/1 (première visite) ou /auth
 *  - Session + onboarded → /maker
 *  - Session + setup incomplet → reprise au bon step
 *  - Clic sur le logo du site (state.home) → page d'accueil, même connecté
 */
export default function RouteResolver() {
  const { state } = useLocation()
  if (state?.home && !Capacitor.isNativePlatform()) return <Landing />
  return <SessionResolver />
}

function SessionResolver() {
  const navigate = useNavigate()
  const resolved = useRef(false)
  const [showPushPrompt, setShowPushPrompt] = useState(false)
  // Etat de la resolution :
  //  - null : on attend de savoir (verifie la session)
  //  - 'landing' : on rend la Landing publique directement (visiteur anonyme)
  //  - 'redirect' : navigate() a deja ete appelle, on attend le re-render
  //
  // ⚡ Optimisation 1er chargement : si AUCUN user n'est persisté (cas normal
  // d'un visiteur anonyme sur wishmaker.fr), on rend la Landing IMMÉDIATEMENT
  // sans attendre supabase.auth.getSession() (qui ajoutait un spinner + un
  // aller-retour avant l'affichage). La vérif session tourne quand même en fond
  // ci-dessous : si une session est trouvée, on redirige. Si un user EST
  // persisté, on garde le spinner (résolution probable = redirection /maker).
  const [renderState, setRenderState] = useState(() => {
    try {
      if (useAuthStore.getState().user) return null
      // En NATIF (app installée), on n'affiche JAMAIS la landing marketing
      // (elle est web only) : on garde le spinner le temps de router vers
      // l'onboarding / l'auth → évite un flash de la page marketing.
      if (Capacitor.isNativePlatform()) return null
      return 'landing'
    } catch {
      return 'landing'
    }
  })
  const pendingUserId = useRef(null)
  const pendingDest = useRef('/maker')

  useEffect(() => {
    if (resolved.current) return
    resolved.current = true

    ;(async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          // is_suspended / suspension_type / suspended_until sont des colonnes
          // privées : lecture via la RPC get_my_profile plutôt qu'en direct.
          const profile = await fetchMyProfile().catch(() => null)

          // Suspension active → écran dédié directement (la RLS bloque déjà
          // les écritures côté serveur, ceci est l'UX).
          if (isSuspendedActive(profile)) {
            setRenderState('redirect')
            navigate('/suspended', { replace: true })
            return
          }

          if (profile?.onboarding_completed) {
            // Achats Google Play payés mais pas encore crédités (coupure réseau,
            // app tuée…) → on les rejoue en arrière-plan. Sans effet sur le web.
            retryPendingPlayPurchases().catch(() => {})
            // Vœu partagé → destination de retour (sinon /maker)
            const dest = takeAppLink() || consumePostAuthRedirect('/maker')
            // Vérifier si on doit montrer le pré-écran push
            const pushAsked = localStorage.getItem('push_asked')
            const pushDenied = localStorage.getItem('push_denied')
            const nativePlatform = Capacitor.isNativePlatform()
            const hasNotifAPI = 'Notification' in window && 'PushManager' in window
            // Web : on se base sur l'API Web Push. Natif : Capacitor gère les
            // push (l'API Web Push n'existe pas dans la WebView) → on montre le
            // pré-écran, et la permission système est demandée à l'acceptation.
            const canPush = nativePlatform || hasNotifAPI
            const alreadyGranted = !nativePlatform && hasNotifAPI && Notification.permission === 'granted'

            if (!pushAsked && !pushDenied && canPush && !alreadyGranted) {
              pendingUserId.current = session.user.id
              pendingDest.current = dest
              setShowPushPrompt(true)
              return
            }
            // Déjà accordé (web) → s'assurer que la subscription est enregistrée
            if (alreadyGranted) {
              requestPushPermission(session.user.id).catch(() => {})
            }
            // Natif : si l'autorisation système est déjà accordée, on réenregistre
            // le jeton à chaque lancement (il peut changer : réinstallation,
            // passage APNs → FCM sur iPhone…). Aucune fenêtre n'est affichée.
            if (nativePlatform) {
              getNotifPermission()
                .then((p) => { if (p === 'granted') return requestPushPermission(session.user.id) })
                .catch(() => {})
            }
            setRenderState('redirect')
            navigate(dest, { replace: true })
            return
          }
          const dest = nextSetupStep(profile, session.user) || '/setup/localisation'
          setRenderState('redirect')
          navigate(dest, { replace: true })
          return
        }
        // Visiteur anonyme.
        // NATIF : la landing marketing n'a aucun sens dans l'app installée
        // (bouton « Télécharger l'application »…). On envoie vers l'onboarding
        // (1re ouverture) puis l'écran d'inscription /auth.
        if (Capacitor.isNativePlatform()) {
          // Vœu ouvert depuis un lien : consultable sans compte dans l'app.
          const link = takeAppLink()
          if (link) {
            setRenderState('redirect')
            navigate(link, { replace: true })
            return
          }
          const onboardingSeen = localStorage.getItem('onboarding_seen') === 'true'
          setRenderState('redirect')
          navigate(onboardingSeen ? '/auth' : '/onboarding/1', { replace: true })
          return
        }
        // WEB : on rend directement la Landing publique a / (SEO + Apple/Google
        // voient une vraie homepage marketing presentant Wish Maker SAS).
        setRenderState('landing')
      } catch (err) {
        console.error('[resolver]', err)
        // Erreur lecture session : fallback sur la Landing (publique, safe)
        setRenderState('landing')
      }
    })()
  }, [navigate])

  async function handleAcceptPush() {
    localStorage.setItem('push_asked', 'true')
    if (pendingUserId.current) {
      await requestPushPermission(pendingUserId.current)
    }
    setShowPushPrompt(false)
    navigate(pendingDest.current, { replace: true })
  }

  function handleDeclinePush() {
    localStorage.setItem('push_asked', 'true')
    setShowPushPrompt(false)
    navigate(pendingDest.current, { replace: true })
  }

  // Pré-écran notifications
  if (showPushPrompt) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center text-center max-w-[340px]"
        >
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6"
            style={{ background: 'linear-gradient(135deg,#EEF0FF,#E8E0FF)' }}>
            <span className="text-4xl">🔔</span>
          </div>
          <h2 className="text-xl font-bold text-[#1A1A2E] mb-2">Restez informé</h2>
          <p className="text-sm text-[#8A8A9A] leading-relaxed mb-8">
            Activez les notifications pour être prévenu quand un Maker répond à votre vœu ou vous envoie un message.
          </p>
          <button
            onClick={handleAcceptPush}
            className="w-full h-14 rounded-full text-white font-bold text-[15px] mb-3"
            style={{ background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)' }}
          >
            Activer les notifications
          </button>
          <button
            onClick={handleDeclinePush}
            className="text-sm text-[#8A8A9A] font-medium py-2"
          >
            Plus tard
          </button>
        </motion.div>
      </div>
    )
  }

  // Visiteur anonyme → on rend la Landing publique directement a /
  if (renderState === 'landing') {
    return <Landing />
  }

  // En attente (verification session) ou redirection en cours : petit spinner
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white">
      <div className="w-6 h-6 rounded-full border-2 border-[#5B6BF5] border-t-transparent animate-spin" />
    </div>
  )
}
