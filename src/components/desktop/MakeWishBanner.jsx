import { useTranslation } from 'react-i18next'
import lampeGenie from '../../assets/lampe-genie.svg'

/** Bandeau « Faire un vœu », cliquable en entier comme dans l'app. */
export default function MakeWishBanner({ title, slim = false, onClick }) {
  const { t } = useTranslation()
  return (
    <button type="button" className={`pv-make ${slim ? 'slim' : ''}`} onClick={onClick}>
      <img src={lampeGenie} alt="" />
      <span><b>{title}</b>{t('wisher.home.make_wish_sub')}</span>
      <span className="plus">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
      </span>
    </button>
  )
}
