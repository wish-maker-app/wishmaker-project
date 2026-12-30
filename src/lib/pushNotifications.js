import { Capacitor } from '@capacitor/core'
import { supabase, waitForFreshSession } from './supabase'
import { registerNativePush, unregisterNativePush } from './nativePush'

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

/**
 * Statut ACTUEL de la permission de notifications, cross-plateforme.
 * Renvoie 'granted' | 'denied' | 'default' | 'unsupported'.
 *
 * ⚠️ En natif, on lit la permission Capacitor (FCM/APNs) et NON l'API Web
 * `Notification`, qui ne reflète pas l'état natif dans la WebView (elle
 * renverrait toujours « désactivé » alors que le push natif est bien accordé).
 */
export async function getNotifPermission() {
  if (Capacitor.isNativePlatform()) {
    try {
      const { PushNotifications } = await import('@capacitor/push-notifications')
      const res = await PushNotifications.checkPermissions()
      if (res.receive === 'granted') return 'granted'
      if (res.receive === 'denied') return 'denied'
      return 'default'
    } catch {
      return 'unsupported'
    }
  }
  if (typeof Notification !== 'undefined') return Notification.permission
  return 'unsupported'
}

// Notifications coupées dans le profil : l'autorisation du téléphone (ou du
// navigateur) reste accordée, donc on retient ce choix pour cet appareil et ce
// compte. Sans ça, la réinscription automatique au lancement les réactiverait.
const OFF_KEY = 'push_off_'
const isPushOff = (userId) => localStorage.getItem(OFF_KEY + userId) === 'true'

/** Les notifications sont-elles actives pour ce compte sur cet appareil ? */
export async function isPushEnabled(userId) {
  return !!userId && !isPushOff(userId) && (await getNotifPermission()) === 'granted'
}

/** Au lancement : réinscrit l'appareil, sauf si l'utilisateur a coupé les notifications. */
export async function refreshPushRegistration(userId) {
  if (await isPushEnabled(userId)) return requestPushPermission(userId)
  return false
}

/** Coupe les notifications de ce compte sur cet appareil. Renvoie false en cas d'échec. */
export async function disablePush(userId) {
  if (!(await waitForFreshSession())) return false
  localStorage.setItem(OFF_KEY + userId, 'true')
  const ok = Capacitor.isNativePlatform() ? await unregisterNativePush(userId) : await unsubscribeFromPush(userId)
  if (!ok) localStorage.removeItem(OFF_KEY + userId)
  return ok
}

async function unsubscribeFromPush(userId) {
  try {
    const registration = await navigator.serviceWorker?.getRegistration()
    const subscription = await registration?.pushManager?.getSubscription()
    if (!subscription) return true
    const { error } = await supabase.from('push_subscriptions').delete().eq('user_id', userId).eq('endpoint', subscription.endpoint)
    if (error) throw error
    await subscription.unsubscribe().catch(() => {})
    return true
  } catch (err) {
    console.error('Push unsubscribe failed:', err)
    return false
  }
}

export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null
  try {
    const registration = await navigator.serviceWorker.register('/sw.js')
    return registration
  } catch (err) {
    console.error('SW registration failed:', err)
    return null
  }
}

export async function requestPushPermission(userId) {
  localStorage.removeItem(OFF_KEY + userId) // activation demandée → annule une coupure précédente
  // App native (iOS/Android) → push NATIF (APNs/FCM) au lieu du Web Push.
  // Sur le web/PWA, on continue avec le Web Push (VAPID) ci-dessous.
  if (Capacitor.isNativePlatform()) return registerNativePush(userId)

  if (!('Notification' in window) || !('PushManager' in window)) return false

  // Vérifier si déjà accordé et souscrit
  if (Notification.permission === 'granted') {
    localStorage.removeItem('push_denied') // réautorisé depuis les réglages du navigateur
    return subscribeToPush(userId)
  }

  // Vérifier si déjà refusé
  if (localStorage.getItem('push_denied') === 'true') return false

  if (Notification.permission === 'denied') {
    localStorage.setItem('push_denied', 'true')
    return false
  }

  // Demander la permission
  const permission = await Notification.requestPermission()
  if (permission === 'granted') {
    await subscribeToPush(userId)
    return true
  } else {
    localStorage.setItem('push_denied', 'true')
    return false
  }
}

async function subscribeToPush(userId) {
  try {
    const registration = await navigator.serviceWorker.ready

    // Vérifier si déjà souscrit
    let subscription = await registration.pushManager.getSubscription()

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      })
    }

    const subJson = subscription.toJSON()

    // Sauvegarder dans Supabase
    await supabase.from('push_subscriptions').upsert({
      user_id: userId,
      endpoint: subJson.endpoint,
      p256dh: subJson.keys?.p256dh || null,
      auth: subJson.keys?.auth || null,
    }, { onConflict: 'user_id,endpoint' })

    return true
  } catch (err) {
    console.error('Push subscription failed:', err)
    return false
  }
}
