import { useSyncExternalStore } from 'react'
import { Capacitor } from '@capacitor/core'

const QUERY = '(min-width: 900px)'
const native = Capacitor.isNativePlatform()

function subscribe(onChange) {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

/** Site ouvert sur un grand écran. Toujours faux dans l'app iOS / Android. */
export default function useDesktop() {
  return useSyncExternalStore(subscribe, () => !native && window.matchMedia(QUERY).matches)
}
