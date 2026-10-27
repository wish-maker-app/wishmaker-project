import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, withTimeout, warmupConnection } from '../lib/supabase'
import { fetchMyProfile } from '../lib/userProfile'
import { logEvent } from '../lib/clientLog'
import useAuthStore from '../store/authStore'
import { Capacitor } from '@capacitor/core'
import { unregisterNativePush } from '../lib/nativePush'
import { clearAppBadge } from '../lib/appBadge'

export function useAuth() {
  // Sélecteurs sélectifs : chaque ligne n'observe qu'une seule slice du store,
  // donc seuls les composants qui utilisent la prop changée re-renderent.
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const setUser = useAuthStore((s) => s.setUser)
  const setProfile = useAuthStore((s) => s.setProfile)
  const logout = useAuthStore((s) => s.logout)
  const bumpAuthTick = useAuthStore((s) => s.bumpAuthTick)
  const navigate = useNavigate()

  useEffect(() => {
    // Au mount : on re-synchronise le store Zustand avec la VRAIE session Supabase.
    // Sinon après un refresh, le store persisté peut montrer un user logué alors
    // que la session Supabase a expiré/disparu → queries retournent vide (RLS).
    ;(async () => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()

      if (session?.user) {
        const expiresAt = (session.expires_at || 0) * 1000
        let activeSession = session

        // Si le token expire dans <5min, refresh anticipé
        if (expiresAt - Date.now() < 5 * 60 * 1000) {
          try {
            const { data: refreshed } = await supabase.auth.refreshSession()
            if (refreshed?.session) activeSession = refreshed.session
          } catch {}
        }
        setUser(activeSession.user)

        // ⚡ Propagation explicite du JWT à Realtime → les RLS-protected channels
        // (messages, conversations) reçoivent bien les events filtrés par participant.
        // Sans ça, Realtime peut conserver un ancien token après refresh → events
        // silencieusement bloqués par RLS, sensation de "BDD pas connectée".
        try { supabase.realtime.setAuth(activeSession.access_token) } catch {}

        // ⚡ Bump authTick IMMÉDIATEMENT après validation session, AVANT le fetch
        // profile. Sinon les pages (Inbox, Maker/Home) qui dépendent de authTick
        // attendent ~500ms le retour du profil avant de re-fetcher → écran "vide"
        // pendant ce temps. Le bump précoce déclenche le re-fetch des pages dès
        // que la session est connue valide, en parallèle du fetch profile.
        bumpAuthTick()

        // Skip refetch profil si déjà en store pour le bon user → évite flash blanc
        // au retour de Profile/Edit (le hook re-fire à chaque mount sinon).
        const cachedProfile = useAuthStore.getState().profile
        if (!cachedProfile || cachedProfile.id !== activeSession.user.id) {
          await fetchProfile(activeSession.user.id)
        }
      } else if (useAuthStore.getState().user) {
        // Session absente alors que le store croit l'utilisateur connecté.
        // DEUX cas très différents :
        //  - Échec TRANSITOIRE du refresh interne (réseau zombie au cold start
        //    d'une PWA discardée — auth-js renvoie session null + erreur
        //    retryable SANS effacer le storage) → on NE déconnecte PAS, on
        //    lance la chaîne de retries du réveil ; l'utilisateur garde son
        //    cache à l'écran et la session revient en quelques secondes.
        //  - Vraiment plus de session (logout autre onglet, token révoqué,
        //    storage purgé) → logout + retour à l'auth, comme avant.
        const retryable = sessionError && (
          sessionError.name === 'AuthRetryableFetchError' ||
          sessionError.status === 0 ||
          /fetch|network|timeout|failed/i.test(sessionError.message || '')
        )
        if (retryable) {
          console.warn('[useAuth] session irrécupérable au mount (réseau ?), retry au lieu de logout:', sessionError?.message)
          handleResume()
        } else {
          logout()
          navigate('/auth', { replace: true })
        }
      }
    })()

    // ─── Réveil de l'app (retour d'arrière-plan) ───
    // Deux évènements DISTINCTS à couvrir :
    //  - 'visibilitychange' (visible) : changement d'onglet, minimisation, ou
    //    réveil PWA mobile.
    //  - window 'focus' : sur DESKTOP, quand on bascule vers une AUTRE APP
    //    (ex: éditeur de code) en laissant la fenêtre Chrome visible, le
    //    navigateur ne déclenche PAS visibilitychange (la page reste "visible")
    //    mais déclenche bien blur/focus. Sans ce handler, l'app ne se
    //    re-synchronise jamais au retour d'app → connexion réseau morte →
    //    la requête suivante (ex: ouvrir un vœu) hang.
    // On reconnecte la session + Realtime et on bump authTick (les pages
    // refetchent, et leur dedup absorbe un éventuel double déclenchement).
    let lastResumeTs = 0
    let resumeRetryTimer = null
    let disposed = false // posé au cleanup : un resume en vol ne doit plus replanifier
    // Délais des retries au réveil. Le 1er essai part presque toujours sur une
    // connexion HTTP/2 zombie (4-8s d'abort+retry) : un échec ici était
    // DÉFINITIF avant (one-shot) → plus aucune resynchro sans tuer l'app.
    const RESUME_RETRY_DELAYS = [1500, 4000, 10000]
    async function handleResume(attempt = 0) {
      if (attempt === 0) {
        // Anti double-run : focus + visibilitychange peuvent tomber ensemble.
        if (Date.now() - lastResumeTs < 1000) return
        lastResumeTs = Date.now()
        // Un nouveau réveil annule la chaîne de retries précédente.
        if (resumeRetryTimer) { clearTimeout(resumeRetryTimer); resumeRetryTimer = null }
      }
      try {
        // Boîte noire : trace le DÉBUT du resume (un resume sans resume_ok ni
        // resume_fail ensuite = il s'est perdu en route, c'est une info en soi).
        logEvent('resume_start', { attempt })
        // RÉCHAUFFEUR de connexion : après un gel, la 1re requête part sur une
        // connexion HTTP/2 zombie et perd ~4 s dans l'abort+retry. Purge
        // partagée (lib/supabase), dédupliquée 5s entre tous les appelants.
        if (attempt === 0) await warmupConnection()
        // Borné : getSession peut hanger sur le verrou interne d'auth-js
        // pendant qu'un refresh rame sur la connexion morte.
        const { data: { session } } = await withTimeout(supabase.auth.getSession(), 8000, 'SESSION_TIMEOUT')
        if (!session) {
          // Pas de session : si le store croit qu'on est connecté, c'est un
          // échec transitoire de restauration/refresh → on réessaie. Sinon
          // (vraiment déconnecté, ex: page login), on ne fait rien.
          if (useAuthStore.getState().user) throw new Error('NO_SESSION_AT_RESUME')
          return
        }
        let activeSession = session
        const expiresAt = (session.expires_at || 0) * 1000
        // Refresh si token expire dans < 60s
        if (expiresAt - Date.now() < 60 * 1000) {
          const { data: refreshed } = await withTimeout(supabase.auth.refreshSession(), 8000, 'REFRESH_TIMEOUT')
          if (refreshed?.session) {
            setUser(refreshed.session.user)
            activeSession = refreshed.session
          } else if (expiresAt <= Date.now()) {
            // Token déjà expiré ET refresh raté → toute requête partirait en
            // anonyme. On réessaie plutôt que de bumper pour rien.
            throw new Error('REFRESH_FAILED_AT_RESUME')
          }
        }
        // Re-propage le JWT a Realtime (le socket a pu droper en arriere-plan).
        // IMPORTANT : le token de la session ACTIVE (rafraîchie le cas échéant)
        // — repropager l'ancien après un refresh laissait le join payload des
        // canaux sur un token périmé.
        try { supabase.realtime.setAuth(activeSession.access_token) } catch { /* best-effort */ }
        logEvent('resume_ok', { attempt, exp: Math.round((((activeSession.expires_at || 0) * 1000) - Date.now()) / 1000) })
        // Bump → les pages re-fetchent (et debloquent une eventuelle query morte)
        bumpAuthTick()
      } catch (err) {
        console.warn(`[useAuth] resume refresh failed (essai ${attempt + 1}):`, err?.message)
        logEvent('resume_fail', { attempt, err: err?.message })
        // Retry borné, app visible uniquement : la session/connexion se
        // rétablit en général en quelques secondes après le réveil.
        // disposed : un resume encore en vol à l'unmount ne replanifie pas.
        if (!disposed && attempt < RESUME_RETRY_DELAYS.length && !resumeRetryTimer) {
          resumeRetryTimer = setTimeout(() => {
            resumeRetryTimer = null
            if (!disposed && document.visibilityState === 'visible') handleResume(attempt + 1)
          }, RESUME_RETRY_DELAYS[attempt])
        }
      }
    }
    function onVisibility() {
      if (document.visibilityState === 'visible') handleResume()
    }
    // Wrapper : window 'focus' passe l'Event en 1er argument — il ne doit pas
    // être interprété comme le compteur d'essais.
    function onFocus() { handleResume() }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onFocus)

    // Écoute les changements de session.
    // ⚠️ RÈGLE VITALE (cause du bug « plus rien ne marche après un retour
    // d'app ») : ce callback s'exécute PENDANT que auth-js tient son VERROU
    // interne. Toute requête supabase await-ée ICI rappelle getSession(), qui
    // attend ce même verrou → DEADLOCK DÉFINITIF : plus aucune requête de
    // toute l'app ne part jusqu'au reload (piège documenté par Supabase).
    // iOS/Android RÉ-ÉMETTENT SIGNED_IN à chaque retour au premier plan →
    // chaque bascule d'app gelait l'app entière (signature boîte noire :
    // resume_start puis silence total). Donc : UNIQUEMENT du synchrone ici,
    // et les requêtes sont DIFFÉRÉES hors du callback via setTimeout(0).
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        logEvent('auth_event', { event: String(event) })
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user)
          setTimeout(() => {
            // Skip si le profil du bon user est déjà en store (SIGNED_IN
            // re-émis à chaque focus → éviter une rafale de selects inutiles)
            const cached = useAuthStore.getState().profile
            if (!cached || cached.id !== session.user.id) {
              fetchProfile(session.user.id).catch(() => {})
            }
            // is_online + last_active_at : ce point se déclenche à CHAQUE
            // ouverture/réveil de l'app → c'est le marqueur d'activité qui
            // alimente la séquence de relance des inactifs (J1/J3/J6/J9).
            supabase.from('users')
              .update({ is_online: true, last_active_at: new Date().toISOString() })
              .eq('id', session.user.id)
              .then(() => {}, () => {})
          }, 0)
        }

        // Token rafraîchi → on met à jour le user + on bump pour déclencher refetch
        if (event === 'TOKEN_REFRESHED' && session?.user) {
          setUser(session.user)
          // ⚡ Re-propager le nouveau JWT à Realtime (sinon les channels gardent l'ancien)
          try { supabase.realtime.setAuth(session.access_token) } catch { /* best-effort */ }
          bumpAuthTick()
        }

        if (event === 'SIGNED_OUT') {
          logout()
        }
      }
    )

    return () => {
      disposed = true
      subscription.unsubscribe()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', onFocus)
      if (resumeRetryTimer) { clearTimeout(resumeRetryTimer); resumeRetryTimer = null }
    }
  }, [])

  async function fetchProfile(userId) {
    // Passe par la RPC get_my_profile() : depuis le correctif de sécurité, un
    // select('*') sur users est refusé (colonnes privées non accordées au rôle
    // authenticated). La RPC filtre elle-même sur auth.uid(), le paramètre
    // userId ne sert donc plus qu'aux logs.
    const data = await fetchMyProfile()

    if (data) {
      setProfile(data)
      return data
    }

    // Profil inexistant (premier login OAuth ou race avec le trigger) — fallback
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const meta = user.user_metadata || {}
      // `email` volontairement absent : la colonne n'est plus accordée en
      // écriture au client, c'est le trigger handle_new_user qui la remplit
      // depuis auth.users.
      const newProfile = {
        id: user.id,
        prenom: meta.prenom || meta.full_name?.split(' ')[0] || meta.name?.split(' ')[0] || '',
        nom: meta.nom || meta.full_name?.split(' ').slice(1).join(' ') || meta.name?.split(' ').slice(1).join(' ') || '',
        pseudo: meta.pseudo || null,
        type_compte: meta.type_compte || 'particulier',
        avatar_url: meta.avatar_url || meta.picture || null,
      }
      // insert simple plutôt qu'upsert : l'upsert générait un ON CONFLICT DO
      // UPDATE incluant `id`, colonne non accordée en écriture. En cas de
      // conflit (le trigger a gagné la course), on relit simplement le profil.
      const { error: insertErr } = await supabase.from('users').insert(newProfile)
      if (insertErr && insertErr.code !== '23505') {
        console.error('[useAuth] fallback profile insert error:', insertErr)
      }
      const created = await fetchMyProfile()
      if (created) setProfile(created)
      return created
    }
    return null
  }

  async function signOut() {
    // Stratégie : libérer l'utilisateur IMMÉDIATEMENT (nettoyage local + nav),
    // puis exécuter les opérations réseau en background. Évite tout blocage
    // mobile sur réseau lent — la déconnexion est ressentie comme instantanée.
    const userId = user?.id

    // Fire-and-forget : on n'attend pas (timeout 800ms suffit en bonne réception)
    if (userId) {
      // Notifications : cet appareil ne doit plus recevoir celles de ce compte,
      // et la pastille de l'icône repart à zéro. On ATTEND la désinscription
      // (1 s max, app native uniquement) : elle doit partir avec la session,
      // avant le nettoyage local ci-dessous (la RLS l'exige).
      clearAppBadge().catch(() => {})
      if (Capacitor.isNativePlatform()) {
        await Promise.race([
          unregisterNativePush(userId).catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 1000)),
        ])
      }
      Promise.race([
        supabase.from('users').update({ is_online: false }).eq('id', userId),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ]).catch(() => {})
    }

    // Nettoyage forcé du localStorage Supabase
    try {
      const ref = (import.meta.env.VITE_SUPABASE_URL || '').match(/https:\/\/([^.]+)/)?.[1]
      if (ref) localStorage.removeItem(`sb-${ref}-auth-token`)
      localStorage.removeItem('wishmaker-auth')
    } catch {}

    // Libère l'utilisateur tout de suite — UI navigue vers /auth
    logout()
    navigate('/auth', { replace: true })

    // Sign-out Supabase en background (révoque le refresh token côté serveur)
    supabase.auth.signOut().catch((err) => {
      console.warn('[signOut] supabase signOut bg failed:', err?.message)
    })
  }

  return { user, profile, signOut, fetchProfile }
}
