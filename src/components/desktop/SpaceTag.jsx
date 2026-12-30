import { useTranslation } from 'react-i18next'
import lampeSvg from '../../assets/lampe.svg'
import genieSvg from '../../assets/genie.svg'

/** Étiquette « Espace Wisher » / « Espace Maker » au-dessus du titre. */
export default function SpaceTag({ space }) {
  const { t } = useTranslation()
  const wisher = space === 'wisher'
  return (
    <div className="pv-space">
      <img src={wisher ? lampeSvg : genieSvg} alt="" style={{ height: wisher ? 13 : 20 }} />
      {t(wisher ? 'desktop.espace_wisher' : 'desktop.espace_maker')}
    </div>
  )
}
