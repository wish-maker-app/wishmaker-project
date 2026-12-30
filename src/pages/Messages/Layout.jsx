import { lazy, Suspense } from 'react'
import { Outlet, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import useDesktop from '../../hooks/useDesktop'
import DeskPage from '../../components/desktop/DeskPage'

const Inbox = lazy(() => import('./Inbox'))
const Chat = lazy(() => import('./Chat'))

/** Ordinateur : liste et discussion côte à côte. Téléphone : une page à la fois. */
export default function MessagesLayout() {
  const { t } = useTranslation()
  const { id } = useParams()
  const desktop = useDesktop()
  if (!desktop) return <Outlet />

  return (
    <DeskPage>
      <div className="pv-wrap pv-msg">
        <h1 className="pv-title">{t('messages.titre')}</h1>
        <div>
          <Suspense fallback={<section />}>
            <section><Inbox embedded activeId={id} /></section>
            <section>
              {id ? <Chat key={id} embedded /> : (
                <div className="pv-pick">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#C9CCE6" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z" /></svg>
                  {t('desktop.choisir_conversation')}
                </div>
              )}
            </section>
          </Suspense>
        </div>
      </div>
    </DeskPage>
  )
}
