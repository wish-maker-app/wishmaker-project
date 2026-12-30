import { useRef, useState } from 'react'
import { APP_STORE_URL, PLAY_STORE_URL } from '../../lib/storeLinks'
import { isMobileDevice } from '../../lib/device'
import { CloseIcon } from './icons'
import './public.css'

const STORES = [
  {
    id: 'apple', url: APP_STORE_URL, img: '/badges/app-store.svg', alt: "Télécharger dans l'App Store",
    qr: '/badges/qr-app-store.svg', device: 'votre iPhone ou iPad', link: "Ouvrir l'App Store sur cet ordinateur",
  },
  {
    id: 'google', url: PLAY_STORE_URL, img: '/badges/google-play.png', alt: 'Disponible sur Google Play',
    qr: '/badges/qr-google-play.svg', device: 'votre téléphone Android', link: 'Ouvrir Google Play sur cet ordinateur',
  },
]

/** Badges des stores : ouvrent le store sur téléphone et tablette, un QR code sur ordinateur. */
export default function StoreBadges({ className = 'pv-stores' }) {
  const dialog = useRef(null)
  const [store, setStore] = useState(STORES[0])

  function open(e, s) {
    if (isMobileDevice) return
    e.preventDefault()
    setStore(s)
    dialog.current.showModal()
  }

  return (
    <>
      <div className={className}>
        {STORES.map((s) => (
          <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" onClick={(e) => open(e, s)}>
            <img className={s.id} src={s.img} alt={s.alt} />
          </a>
        ))}
      </div>
      {!isMobileDevice && (
        <dialog ref={dialog} className="pv-dialog pv-qr" aria-labelledby="pv-qr-title"
          onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}>
          <div>
            <button type="button" className="x" aria-label="Fermer" onClick={() => dialog.current.close()}><CloseIcon size={16} stroke={2.4} /></button>
            <h2 id="pv-qr-title">Télécharger l'application</h2>
            <p>Scannez ce code avec l'appareil photo de {store.device}.</p>
            <img src={store.qr} alt={`QR code : ${store.alt}`} width="190" height="190" />
            <a className="pv-link" href={store.url} target="_blank" rel="noopener noreferrer">{store.link}</a>
          </div>
        </dialog>
      )}
    </>
  )
}
