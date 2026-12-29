import { APP_STORE_URL, PLAY_STORE_URL } from '../../lib/storeLinks'

export default function StoreBadges({ className = 'pv-stores' }) {
  return (
    <div className={className}>
      <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
        <img className="apple" src="/badges/app-store.svg" alt="Télécharger dans l'App Store" />
      </a>
      <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
        <img className="google" src="/badges/google-play.png" alt="Disponible sur Google Play" />
      </a>
    </div>
  )
}
