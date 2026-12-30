import { Capacitor } from '@capacitor/core'
import { supabase } from './supabase'

/**
 * Notifications push NATIVES (Capacitor / APNs + FCM).
 *
 * ⚠️ GUARDÉ : tout est no-op hors app native (iOS/Android). Sur le web/PWA, on
 * garde le Web Push (VAPID) existant — voir pushNotifications.js qui délègue ici
 * uniquement quand Capacitor.isNativePlatform() est vrai.
 *
 * Le token natif (FCM sur Android, APNs relayé par FCM sur iOS) est stocké dans
 * push_subscriptions.endpoint, avec platform = 'android' | 'ios'. L'Edge Function
 * d'envoi distingue ensuite web (Web Push) vs natif (FCM) via la colonne platform.
 */

let listenersReady = false
let currentUserId = null
// Dernier jeton push de CET appareil : permet de le désinscrire à la déconnexion.
const TOKEN_KEY = 'native_push_token'

export async function registerNativePush(userId) {
  if (!Capacitor.isNativePlatform()) return false
  currentUserId = userId || currentUserId
  if (!currentUserId) return false

  try {
    const { PushNotifications } = await import('@capacitor/push-notifications')

    // Listeners posés UNE SEULE FOIS. Le token arrive de façon asynchrone via
    // l'event 'registration' (après register()).
    if (!listenersReady) {
      listenersReady = true

      PushNotifications.addListener('registration', async (token) => {
        try {
          try { localStorage.setItem(TOKEN_KEY, token.value) } catch { /* ignore */ }
          if (!currentUserId) return
          // claim_push_endpoint : retire ce jeton des AUTRES comptes (même
          // appareil, autre compte ou réinstallation) puis l'inscrit pour le
          // compte connecté. Repli sur l'upsert simple si la RPC n'existe pas.
          const { error: claimErr } = await supabase.rpc('claim_push_endpoint', {
            p_endpoint: token.value,
            p_platform: Capacitor.getPlatform(),
          })
          if (claimErr) {
            await supabase.from('push_subscriptions').upsert({
              user_id: currentUserId,
              endpoint: token.value,               // token FCM/APNs
              platform: Capacitor.getPlatform(),   // 'android' | 'ios'
            }, { onConflict: 'user_id,endpoint' })
          }
        } catch (e) {
          console.warn('[nativePush] enregistrement token échoué:', e?.message)
        }
      })

      PushNotifications.addListener('registrationError', (err) => {
        console.warn('[nativePush] erreur registration:', err?.error)
      })

      // Tap sur une notification → navigation vers l'URL portée par la notif
      // (même mécanique SPA que main.jsx pour rester dans la WebView).
      PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
        const url = action?.notification?.data?.url
        if (!url) return
        if (url.startsWith('/')) {
          history.pushState(null, '', url)
          window.dispatchEvent(new PopStateEvent('popstate'))
        } else {
          window.location.href = url
        }
      })
    }

    // Demande de permission puis enregistrement auprès d'APNs/FCM.
    const perm = await PushNotifications.requestPermissions()
    if (perm.receive !== 'granted') {
      try { localStorage.setItem('push_denied', 'true') } catch { /* ignore */ }
      return false
    }
    await PushNotifications.register() // déclenche l'event 'registration'
    return true
  } catch (e) {
    console.warn('[nativePush] register échoué:', e?.message)
    return false
  }
}

/**
 * Déconnexion : désinscrit CET appareil des notifications du compte qui se
 * déconnecte (sinon il continuerait à recevoir celles de l'ancien compte).
 * Sert aussi au réglage « Notifications » du profil. Renvoie false en cas d'échec.
 * À appeler AVANT supabase.auth.signOut() (la RLS exige la session).
 */
export async function unregisterNativePush(userId) {
  currentUserId = null
  if (!Capacitor.isNativePlatform() || !userId) return false
  let token = null
  try { token = localStorage.getItem(TOKEN_KEY) } catch { /* ignore */ }
  if (!token) return true
  try {
    const { error } = await supabase.from('push_subscriptions').delete().eq('user_id', userId).eq('endpoint', token)
    if (error) throw error
    return true
  } catch (e) {
    console.warn('[nativePush] désinscription échouée:', e?.message)
    return false
  }
}
