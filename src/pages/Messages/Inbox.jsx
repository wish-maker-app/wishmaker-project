import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion'
import toast from 'react-hot-toast'
import BottomTabBar from '../../components/layout/BottomTabBar'
import useAuthStore from '../../store/authStore'
import { useMessages } from '../../hooks/useMessages'
import { subscribeResilient } from '../../lib/realtimeResilient'
import { realtimeProbe } from '../../lib/realtimeProbe'
import { logEvent } from '../../lib/clientLog'
import CategoryFallback from '../../components/ui/CategoryFallback'
import BottomSheet from '../../components/ui/BottomSheet'
import PullToRefresh from '../../components/ui/PullToRefresh'
import { getCached } from '../../lib/wishesCache'

const SWIPE_REVEAL = 80  // px que le bouton occupe quand révélé
const SWIPE_THRESHOLD = 50  // px minimum à draguer pour snap ouvert

function Avatar({ user, size = 52 }) {
  const initials = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`
  return (
    <div className="relative flex-shrink-0">
      <div
        className="rounded-full flex items-center justify-center font-bold text-white overflow-hidden border border-[#E8E8E8]"
        style={{ width: size, height: size, background: 'linear-gradient(135deg,#8A8A9A,#B0B0B0)' }}
      >
        {user.avatar_url ? (
          <img src={user.avatar_url} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
        ) : (
          <span className="text-sm">{initials}</span>
        )}
      </div>
      {user.is_online && (
        <span className="absolute bottom-0.5 left-0.5 w-3 h-3 rounded-full bg-[#22C55E] border-2 border-white" />
      )}
    </div>
  )
}

function WishThumb({ wish, size = 52 }) {
  const coverUrl = wish?.wish_images?.[0]?.url
  const slug = wish?.category?.slug
  return (
    <div
      // rounded-xl (0.75rem) → distingue visuellement un voeu (carre arrondi)
      // d'un avatar utilisateur (cercle parfait). Pattern Vinted / Marketplace
      // pour signifier "produit / objet" vs "personne".
      className="rounded-xl flex-shrink-0 overflow-hidden flex items-center justify-center bg-[#EEF0FF]"
      style={{ width: size, height: size }}
    >
      {coverUrl ? (
        <img src={coverUrl} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
      ) : (
        <CategoryFallback slug={slug} iconSize={Math.round(size * 0.5)} />
      )}
    </div>
  )
}

/**
 * Ligne de conversation avec swipe-to-delete (style iOS / Vinted).
 * - Drag horizontal à gauche révèle un bouton rouge "Supprimer"
 * - Tap ailleurs ou swipe right referme
 * - Tap sur la ligne (quand fermée) ouvre la conversation
 */
function ConversationItem({ conv, active, onClick, onDelete }) {
  const x = useMotionValue(0)
  const bgOpacity = useTransform(x, [-SWIPE_REVEAL, -20, 0], [1, 0.6, 0])
  const [isOpen, setIsOpen] = useState(false)

  function handleDragEnd(_, info) {
    if (info.offset.x < -SWIPE_THRESHOLD) {
      animate(x, -SWIPE_REVEAL, { type: 'spring', stiffness: 380, damping: 32 })
      setIsOpen(true)
    } else {
      animate(x, 0, { type: 'spring', stiffness: 380, damping: 32 })
      setIsOpen(false)
    }
  }

  function close() {
    animate(x, 0, { type: 'spring', stiffness: 380, damping: 32 })
    setIsOpen(false)
  }

  function handleClick() {
    if (isOpen) { close(); return }
    onClick()
  }

  return (
    <div className="relative overflow-hidden">
      {/* Action rouge en dessous */}
      <motion.div
        style={{ opacity: bgOpacity }}
        className="absolute inset-y-0 right-0 flex items-center"
      >
        <button
          onClick={() => { close(); onDelete(conv) }}
          className="h-full px-5 flex flex-col items-center justify-center gap-1 text-white font-semibold text-[11px]"
          style={{ background: '#EF4444', width: SWIPE_REVEAL }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3,6 5,6 21,6"/>
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
          </svg>
          Supprimer
        </button>
      </motion.div>

      {/* Contenu draggable */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -SWIPE_REVEAL, right: 0 }}
        dragElastic={0.1}
        style={{ x }}
        onDragEnd={handleDragEnd}
        className="bg-white"
      >
        <motion.button
          whileTap={{ scale: isOpen ? 1 : 0.98 }}
          onClick={handleClick}
          className="flex items-center gap-3 w-full px-5 py-3 text-left relative"
          // Background plus marque (bleute) si messages non lus → repere immediat
          // dans la liste façon iMessage / WhatsApp.
          style={{ background: active ? '#E6EAFF' : conv.non_lus > 0 ? '#F2F4FF' : '#fff' }}
        >
          <WishThumb wish={conv.wish} />
          <div className="flex-1 min-w-0">
            <p
              className={`text-[15px] truncate ${
                conv.non_lus > 0 ? 'font-extrabold text-[#0F0F1F]' : 'font-bold text-[#1A1A2E]'
              }`}
            >
              {conv.wish_titre || 'Vœu'}
            </p>
            <p
              className={`text-[13px] truncate ${
                conv.non_lus > 0 ? 'font-semibold text-[#1A1A2E]' : 'font-medium text-[#8A8A9A]'
              }`}
            >
              {conv.dernier_message}
            </p>
            <p
              className={`text-[12px] truncate ${
                conv.non_lus > 0 ? 'text-[#5B6BF5] font-semibold' : 'text-[#B0B0B0]'
              }`}
            >
              {conv.interlocuteur.pseudo || conv.interlocuteur.prenom}
              {conv.date && <span className="ml-1">· {conv.date}</span>}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <span
              className={`text-[12px] ${
                conv.non_lus > 0 ? 'font-bold text-[#5B6BF5]' : 'text-[#8A8A9A]'
              }`}
            >
              {conv.heure}
            </span>
            {conv.non_lus > 0 && (
              <span
                className="min-w-[20px] h-5 px-1.5 rounded-full text-white text-[10px] font-bold flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)',
                  boxShadow: '0 2px 6px rgba(91,107,245,0.35)',
                }}
              >
                {conv.non_lus > 99 ? '99+' : conv.non_lus}
              </span>
            )}
          </div>
        </motion.button>
      </motion.div>
    </div>
  )
}

function ConfirmDeleteModal({ open, convName, onClose, onConfirm, loading }) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="text-center mb-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: '#FEE2E2' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3,6 5,6 21,6"/>
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
          </svg>
        </div>
        <h2 className="text-lg font-bold text-[#1A1A2E]">Supprimer la conversation</h2>
        <p className="text-sm text-[#8A8A9A] mt-1 max-w-[280px] mx-auto">
          Toute la conversation {convName ? `avec ${convName}` : ''} et ses messages seront supprimés définitivement. Cette action est irréversible.
        </p>
      </div>
      <button
        onClick={onConfirm}
        disabled={loading}
        className="w-full h-[52px] rounded-full text-white font-bold text-[15px] mb-2 disabled:opacity-50"
        style={{ background: '#EF4444' }}
      >
        {loading ? 'Suppression…' : 'Supprimer définitivement'}
      </button>
      <button onClick={onClose} className="w-full text-sm text-[#8A8A9A] py-2">
        Annuler
      </button>
    </BottomSheet>
  )
}

function transformConversation(conv, userId) {
  const isWisher = conv.wisher_id === userId
  const interlocuteur = isWisher ? conv.maker : conv.wisher
  const msgs = conv.messages || []
  const lastMsg = msgs.length > 0
    ? msgs.reduce((a, b) => new Date(a.created_at) > new Date(b.created_at) ? a : b)
    : null
  const nonLus = msgs.filter((m) => m.sender_id !== userId && !m.is_read).length

  return {
    id: conv.id,
    type: isWisher ? 'voeu' : 'mission',
    wish: conv.wish,
    wish_titre: conv.wish?.titre || '',
    interlocuteur: interlocuteur || { prenom: '?', nom: '?', pseudo: null, is_online: false, avatar_url: null },
    dernier_message: lastMsg?.contenu || '',
    heure: lastMsg ? new Date(lastMsg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '',
    date: lastMsg ? new Date(lastMsg.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '',
    non_lus: nonLus,
  }
}

/** `embedded` : liste affichée à gauche de la discussion, sur ordinateur. */
export default function Inbox({ embedded = false, activeId = null }) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const [chosenTab, setTab] = useState(searchParams.get('tab'))
  const [search, setSearch] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  // booting : 1er chargement sans cache → spinner au lieu d'une fausse "boîte vide".
  const [booting, setBooting] = useState(() => !getCached('conversations'))
  const userId = useAuthStore((s) => s.user?.id)
  const authTick = useAuthStore((s) => s.authTick)
  const { loadConversations, conversations, loading, deleteConversation } = useMessages()

  useEffect(() => {
    let cancelled = false
    let timer = null
    let attempt = 0
    function tryLoad() {
      loadConversations()
        .then(() => { if (!cancelled) setBooting(false) })
        .catch((err) => {
          if (cancelled) return
          // NO_SESSION (session pas prête au cold start) → on reste en "chargement"
          // (spinner) ; le bump authTick relancera dès que la session est validée.
          // Toute autre erreur → on sort du spinner (cache conservé si présent).
          if (err?.message !== 'NO_SESSION') setBooting(false)
          console.warn('[Inbox] loadConversations:', err?.message)
          logEvent('inbox_load_fail', { err: err?.message, attempt })
          // Retry qui n'abandonne JAMAIS tant que la page est visible :
          // 2s/5s/15s puis toutes les 30s. Le backend (instance Supabase) peut
          // avoir des trous de plusieurs minutes — un budget fini laissait un
          // spinner mort qu'aucun événement ne ranimait.
          const delay = [2000, 5000, 15000][attempt] ?? 30000
          attempt += 1
          timer = setTimeout(() => {
            timer = null
            if (!cancelled && document.visibilityState === 'visible') tryLoad()
          }, delay)
        })
    }
    tryLoad()
    return () => { cancelled = true; if (timer) clearTimeout(timer) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authTick])

  // Realtime : nouveau message dans n'importe quelle conv → refetch silencieux
  // pour mettre à jour le compteur "non lus" et le dernier aperçu.
  // Souscription auto-réparante (recréée si le canal meurt en arrière-plan PWA),
  // avec refetch de rattrapage à chaque re-jointe.
  useEffect(() => {
    if (!userId) return
    const sub = subscribeResilient({
      topic: 'inbox-messages',
      label: 'Inbox',
      build: (ch) => ch
        // Nouveau message / nouvelle conversation = vraie nouveauté → refetch
        // (instantané quand le Realtime marche).
        .on('postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages' },
          () => {
            loadConversations().catch(() => {})
          }
        )
        .on('postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'conversations' },
          () => {
            loadConversations().catch(() => {})
          }
        )
        // UPDATE = surtout des flips is_read (lecture) : ne PAS relancer la
        // requête lourde à 4 jointures à chaque flip (rafale lors d'un
        // mark-all-read) → on « nudge » la sonde, qui décidera s'il faut refetch.
        .on('postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'messages' },
          () => {
            realtimeProbe.nudge()
          }
        ),
      // Non forcé : le cooldown 1.5s absorbe le doublon avec le refetch du réveil.
      onResubscribed: () => { loadConversations().catch(() => {}) },
      onSuspect: () => { realtimeProbe.nudge() },
    })
    return () => sub.dispose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  // FILET DE SÉCURITÉ via la SONDE unique partagée (remplace le poll 12 s à 4
  // jointures du v56). La sonde fait 1 requête minuscule (~0,16 ms) à cadence
  // adaptative ; on ne relance le loadConversations COMPLET que sur un VRAI
  // changement (nouveau message non-lu plus récent, ou compteur non-lus qui
  // bouge). Garantit que la liste n'est jamais figée, sans requête lourde à vide.
  useEffect(() => {
    if (!userId) return
    realtimeProbe.setUser(userId)
    let lastMsgAt = null
    let lastUnread = -1
    const unsub = realtimeProbe.subscribe(({ unread, last_msg_at }) => {
      const newer = last_msg_at && (!lastMsgAt || new Date(last_msg_at) > new Date(lastMsgAt))
      const changed = unread !== lastUnread
      lastMsgAt = last_msg_at
      lastUnread = unread
      if (newer || changed) loadConversations().catch(() => {})
    })
    return () => unsub()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  // Refetch au retour au premier plan (visibilitychange seul ; 'focus' faisait doublon)
  useEffect(() => {
    function onVisibility() {
      if (document.visibilityState === 'visible') {
        loadConversations().catch((err) => console.error('[Inbox refocus]', err))
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    const { error } = await deleteConversation(toDelete.id)
    setDeleting(false)
    if (error) {
      toast.error('Impossible de supprimer la conversation')
      console.error('[inbox delete]', error)
      return
    }
    toast.success('Conversation supprimée')
    setToDelete(null)
  }

  // Ordinateur : la liste reste affichée quand on change, crée ou supprime une
  // conversation → on la recharge (sur téléphone, la page est rouverte à chaque fois).
  useEffect(() => {
    if (embedded) loadConversations({ force: true }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embedded, activeId])

  const transformed = conversations.map((c) => transformConversation(c, userId))
  // Sans onglet demandé : celui de la conversation ouverte, sinon les missions.
  const activeType = transformed.find((c) => c.id === activeId)?.type
  const tab = chosenTab || (activeType === 'voeu' ? 'voeux' : 'missions')

  const unreadVoeux = transformed.filter((c) => c.type === 'voeu' && c.non_lus > 0).reduce((sum, c) => sum + c.non_lus, 0)
  const unreadMissions = transformed.filter((c) => c.type === 'mission' && c.non_lus > 0).reduce((sum, c) => sum + c.non_lus, 0)

  const filtered = transformed
    .filter(c => tab === 'missions' ? c.type === 'mission' : c.type === 'voeu')
    .filter(c =>
      !search ||
      (c.interlocuteur.pseudo || '').toLowerCase().includes(search.toLowerCase()) ||
      `${c.interlocuteur.prenom} ${c.interlocuteur.nom}`.toLowerCase().includes(search.toLowerCase()) ||
      (c.wish_titre || '').toLowerCase().includes(search.toLowerCase()) ||
      c.dernier_message.toLowerCase().includes(search.toLowerCase())
    )

  return (
    <div className={`${embedded ? 'h-full' : 'h-screen'} bg-white flex flex-col overflow-hidden`}>

      {/* Header */}
      {!embedded && (
        <div className="px-5 pt-4 pb-2">
          <h1 className="text-xl font-bold text-[#1A1A2E] text-center">{t('messages.titre')}</h1>
        </div>
      )}

      {/* Barre de recherche */}
      <div className="px-5 pt-3 pb-2">
        <div className="relative flex items-center">
          <svg className="absolute left-4 text-[#8A8A9A]" width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="#8A8A9A" strokeWidth="2"/>
            <path d="M21 21l-3.5-3.5" stroke="#8A8A9A" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('messages.recherche')}
            className="w-full h-12 bg-white border border-[#E8E8E8] rounded-full pl-10 pr-12 text-sm text-[#1A1A2E] placeholder-[#B0B0B0] outline-none focus:border-[#5B6BF5] transition-colors"
          />
        </div>
      </div>

      {/* Toggle Mes voeux / Mes missions */}
      <div className="px-5 py-2">
        <div className="flex bg-[#F5F5F5] rounded-full p-1">
          <button
            onClick={() => setTab('voeux')}
            className="flex-1 h-10 rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-1.5"
            style={tab === 'voeux'
              ? { background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)', color: '#fff' }
              : { color: '#8A8A9A' }}
          >
            {t('messages.mes_voeux')}
            {unreadVoeux > 0 && (
              <span className="min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-bold px-1"
                style={tab === 'voeux'
                  ? { background: 'rgba(255,255,255,0.3)', color: '#fff' }
                  : { background: '#EF4444', color: '#fff' }
                }>
                {unreadVoeux > 9 ? '9+' : unreadVoeux}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('missions')}
            className="flex-1 h-10 rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-1.5"
            style={tab === 'missions'
              ? { background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)', color: '#fff' }
              : { color: '#8A8A9A' }}
          >
            {t('messages.mes_missions')}
            {unreadMissions > 0 && (
              <span className="min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-bold px-1"
                style={tab === 'missions'
                  ? { background: 'rgba(255,255,255,0.3)', color: '#fff' }
                  : { background: '#EF4444', color: '#fff' }
                }>
                {unreadMissions > 9 ? '9+' : unreadMissions}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Liste des conversations */}
      <PullToRefresh
        className="flex-1"
        contentClassName={embedded ? 'pb-4' : 'pb-28'}
        onRefresh={() => loadConversations({ force: true })}
      >
        <AnimatePresence initial={false}>
          {filtered.length > 0 ? (
            filtered.map((conv) => (
              <motion.div
                key={conv.id}
                initial={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                transition={{ duration: 0.2 }}
              >
                <ConversationItem
                  conv={conv}
                  active={conv.id === activeId}
                  onClick={() => navigate(`/messages/${conv.id}?tab=${tab}`)}
                  onDelete={(c) => setToDelete(c)}
                />
              </motion.div>
            ))
          ) : booting ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-8 h-8 rounded-full border-4 border-[#5B6BF5] border-t-transparent animate-spin" />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z" stroke="#E0E0E0" strokeWidth="1.5"/>
              </svg>
              <p className="text-[#8A8A9A] text-sm">{t('messages.vide')}</p>
            </div>
          )}
        </AnimatePresence>
      </PullToRefresh>

      <ConfirmDeleteModal
        open={!!toDelete}
        convName={toDelete?.interlocuteur?.pseudo || toDelete?.interlocuteur?.prenom}
        loading={deleting}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />

      {!embedded && <BottomTabBar />}
    </div>
  )
}
