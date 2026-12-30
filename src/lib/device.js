import { Capacitor } from '@capacitor/core'
import { APP_STORE_URL, PLAY_STORE_URL } from './storeLinks'

const ua = navigator.userAgent
const android = /android/i.test(ua)
// Un iPad se présente comme un Mac : seul l'écran tactile le distingue.
const apple = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)

/** Téléphone ou tablette : l'application peut y être installée. */
export const isMobileDevice = android || apple

/** Site ouvert dans le navigateur d'un téléphone ou d'une tablette (pas dans l'app). */
export const isMobileWeb = isMobileDevice && !Capacitor.isNativePlatform()

export const storeUrl = android ? PLAY_STORE_URL : APP_STORE_URL
