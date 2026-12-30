import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import useAppPromptStore from '../../store/appPromptStore'
import { setPostAuthRedirect } from '../../lib/postAuthRedirect'
import { storeUrl } from '../../lib/device'
import { CloseIcon } from './icons'
import './public.css'

/** Proposée à un visiteur sur téléphone qui veut répondre à un vœu ou en publier un. */
export default function AppPrompt() {
  const navigate = useNavigate()
  const dialog = useRef(null)
  const { returnTo, hide } = useAppPromptStore()

  useEffect(() => {
    if (returnTo) dialog.current?.showModal()
    else dialog.current?.close()
  }, [returnTo])

  function stayOnSite() {
    setPostAuthRedirect(returnTo)
    hide()
    navigate('/auth')
  }

  return (
    <dialog ref={dialog} className="pv-dialog pv-app" aria-labelledby="pv-app-title" onClose={hide}
      onClick={(e) => { if (e.target === dialog.current) hide() }}>
      <div>
        <button type="button" className="x" aria-label="Fermer" onClick={hide}><CloseIcon size={16} stroke={2.4} /></button>
        <img src="/logo.png" alt="" width="62" height="60" />
        <h2 id="pv-app-title">Téléchargez l'application pour continuer</h2>
        <p>Répondez aux vœux, publiez les vôtres et recevez les messages directement sur votre téléphone.</p>
        <a className="pv-cta" href={storeUrl} target="_blank" rel="noopener noreferrer">Télécharger l'application</a>
        <button type="button" className="stay" onClick={stayOnSite}>Continuer sur le site</button>
      </div>
    </dialog>
  )
}
