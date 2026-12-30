import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'
import { fetchMyProfile } from '../../lib/userProfile'
import { isSuspendedActive } from '../../lib/suspension'
import useAuthStore from '../../store/authStore'
import BottomSheet from './BottomSheet'
import Button from './Button'

const HOME_PATHS = ['/maker', '/wisher', '/voeux']
const OPEN_DELAY_MS = 2500

// Une seule vérification par compte et par ouverture de l'app.
let checkedUserId = null

/**
 * Demande UNE SEULE FOIS aux inscrits qui n'ont pas accepté les e-mails s'ils
 * veulent les recevoir. Quelle que soit la réponse (ou si la fenêtre est
 * fermée), users.email_prompted_at est renseigné et on ne redemande plus.
 */
export default function EmailConsentPrompt() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const userId = useAuthStore((s) => s.user?.id)
  const profile = useAuthStore((s) => s.profile)
  const setProfile = useAuthStore((s) => s.setProfile)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const eligible =
    !!userId &&
    profile?.id === userId &&
    !!profile.onboarding_completed &&
    !profile.email_consent &&
    !profile.email_prompted_at &&
    !isSuspendedActive(profile) &&
    HOME_PATHS.includes(pathname)

  useEffect(() => {
    if (!eligible || checkedUserId === userId) return
    let cancelled = false
    const timer = setTimeout(async () => {
      // Une autre fenêtre est déjà ouverte : on retentera plus tard.
      if (document.querySelector('.bottom-sheet')) return
      // Le profil en mémoire peut dater : on relit la base avant de demander
      // (réponse déjà donnée sur un autre appareil).
      const fresh = await fetchMyProfile().catch(() => null)
      if (cancelled || !fresh || fresh.id !== userId) return
      checkedUserId = userId
      setProfile(fresh)
      // Colonne absente en base : on ne pourrait pas retenir la réponse.
      if (!('email_prompted_at' in fresh)) return
      if (fresh.email_consent || fresh.email_prompted_at) return
      setOpen(true)
    }, OPEN_DELAY_MS)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [eligible, userId, setProfile])

  async function answer(accepted) {
    if (saving) return
    setSaving(true)
    const now = new Date().toISOString()
    const patch = { email_prompted_at: now }
    if (accepted) {
      patch.email_consent = true
      patch.email_consent_at = now
    }
    try {
      const { error } = await supabase.from('users').update(patch).eq('id', userId)
      if (error) throw error
      const current = useAuthStore.getState().profile
      if (current?.id === userId) setProfile({ ...current, ...patch })
      setOpen(false)
      if (accepted) toast.success(t('email_prompt.thanks'))
    } catch (err) {
      console.error('[email consent prompt]', err)
      // Accord non enregistré : on le dit et on laisse la fenêtre ouverte.
      if (accepted) toast.error(t('common.erreur'))
      else setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <BottomSheet open={open && !!userId} onClose={() => answer(false)}>
      <div className="flex flex-col items-center text-center pt-2">
        <div className="w-16 h-16 rounded-full bg-[#EEEFFE] flex items-center justify-center mb-4">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#5B6BF5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M3 7l9 6 9-6" />
          </svg>
        </div>
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-[#1A1A2E]">{t('email_prompt.title')}</h2>
        <p className="text-sm text-[#6F6F80] leading-relaxed mt-2 mb-5">{t('email_prompt.text')}</p>
        <div className="w-full flex flex-col gap-2.5">
          <Button onClick={() => answer(true)} disabled={saving}>{t('email_prompt.yes')}</Button>
          <Button variant="social" onClick={() => answer(false)} disabled={saving}>
            <span className="text-[13px] font-medium">{t('email_prompt.no')}</span>
          </Button>
        </div>
      </div>
    </BottomSheet>
  )
}
