import { Outlet } from 'react-router-dom'
import useDesktop from '../../hooks/useDesktop'
import PublicFooter from '../public/PublicFooter'
import '../public/public.css'

/** Écrans courts (inscription, confirmation) : carte centrée sur ordinateur. */
export default function Framed() {
  const desktop = useDesktop()
  if (!desktop) return <Outlet />
  return (
    <div className="pv-page pv-desk pv-frame">
      <div className="logo"><img src="/logo.png" alt="" width="34" height="33" />Wish Maker</div>
      <div className="card"><Outlet /></div>
      <PublicFooter />
    </div>
  )
}
