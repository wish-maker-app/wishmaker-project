import { useId } from 'react'
import { useTranslation } from 'react-i18next'

function Choice({ active, title, sub, onClick }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}>
      {title}<small>{sub}</small>
    </button>
  )
}

function Amount({ label, value, onChange, placeholder }) {
  const id = useId()
  return (
    <div className="pv-field">
      <label htmlFor={id}>{label}</label>
      <div className="euro">
        <input id={id} type="number" min="1" step="1" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        <b aria-hidden="true">€</b>
      </div>
    </div>
  )
}

/** Récompense et prestation d'un vœu, sur ordinateur. */
export default function RewardFields({
  type, setType, amount, setAmount, service, setService, serviceAmount, setServiceAmount,
}) {
  const { t } = useTranslation()
  return (
    <>
      <p>{t('desktop.recompense_sub')}</p>
      <div className="pv-choices">
        <Choice active={type === 'argent'} title={t('desktop.argent')} sub={t('desktop.argent_sub')} onClick={() => setType('argent')} />
        <Choice active={type === 'bon_procede'} title={t('wisher.create.recap.bon_procede_label')} sub={t('wisher.create.recap.bon_procede_sub')} onClick={() => setType('bon_procede')} />
      </div>
      {type === 'argent' && <Amount label={t('desktop.montant_recompense')} value={amount} onChange={setAmount} placeholder="5" />}

      <h3>{t('desktop.prestation')}</h3>
      <p>{t('desktop.prestation_sub')}</p>
      <div className="pv-choices">
        <Choice active={service === 'devis'} title={t('wisher.create.recap.devis_label')} sub={t('wisher.create.recap.devis_sub')}
          onClick={() => setService(service === 'devis' ? null : 'devis')} />
        <Choice active={service === 'budget'} title={t('desktop.budget')} sub={t('wisher.create.recap.argent_sub')}
          onClick={() => setService(service === 'budget' ? null : 'budget')} />
      </div>
      {service === 'budget' && <Amount label={t('desktop.montant_budget')} value={serviceAmount} onChange={setServiceAmount} placeholder="20" />}
    </>
  )
}
