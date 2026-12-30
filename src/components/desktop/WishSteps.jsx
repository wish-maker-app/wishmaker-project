import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import useWishFormStore from '../../store/wishFormStore'
import DeskPage from './DeskPage'
import SpaceTag from './SpaceTag'
import WishPreview from './WishPreview'

const PATHS = ['1', '2', '3', '4', 'recap']

/**
 * Création d'un vœu sur ordinateur : étapes en haut, formulaire à gauche,
 * aperçu à droite. `live` : saisie en cours, pas encore enregistrée.
 * `onLeave` : appelé avant de revenir à une étape précédente.
 */
export default function WishSteps({ step, title, intro, live, urgent, onLeave, footer, children, modals }) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const form = useWishFormStore()
  const cover = form.images.find((img) => img.is_cover) || form.images[0]
  const names = t('desktop.etapes', { returnObjects: true })

  function goTo(n) {
    onLeave?.()
    navigate(`/wisher/create/${PATHS[n - 1]}`)
  }

  return (
    <DeskPage modals={modals}>
      <div className="pv-wrap pv-body">
        <SpaceTag space="wisher" />
        <h1 className="pv-title">{t('wisher.create.step1_titre')}</h1>
        <ol className="pv-steps">
          {PATHS.map((path, i) => (
            <li key={path} className={i + 1 <= step ? 'on' : ''} aria-current={i + 1 === step ? 'step' : undefined}>
              <button type="button" disabled={i + 1 >= step} onClick={() => goTo(i + 1)}>{names[i]}</button>
            </li>
          ))}
        </ol>
        <div className="pv-create">
          <section className="pv-panel">
            <h2>{title}</h2>
            {intro && <p className="intro">{intro}</p>}
            {children}
            {footer && (
              <div className="pv-foot">
                <button type="button" className="back" onClick={() => (step === 1 ? navigate('/wisher') : goTo(step - 1))}>
                  {t(step === 1 ? 'common.annuler' : 'common.retour')}
                </button>
                <button type={footer.onClick ? 'button' : 'submit'} form={footer.form} className="pv-cta"
                  onClick={footer.onClick} disabled={footer.disabled}>
                  {footer.label}
                </button>
              </div>
            )}
          </section>
          <WishPreview wish={{ ...form, ...live }} photo={cover?.preview} urgent={urgent} showReward={step === 5} />
        </div>
      </div>
    </DeskPage>
  )
}
