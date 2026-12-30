import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { supabase, withTimeout } from '../lib/supabase'
import { getBlockedIds } from '../lib/blocks'
import useAuthStore from '../store/authStore'

/**
 * Vœux affichés sur les pages publiques du site (accueil, /voeux, /voeux/:id).
 *
 * On ne demande que les champs réellement affichés : du wisher, uniquement son
 * pseudo (jamais le nom, le prénom ni la photo).
 */
const COLUMNS = [
  'id', 'wisher_id', 'titre', 'description', 'statut', 'created_at', 'expires_at',
  'is_urgent', 'urgent_until', 'is_sponsored',
  'type_recompense', 'montant_recompense', 'prestation_type', 'prestation_montant',
  'ville', 'latitude', 'longitude',
  'wish_images', 'wish_tags', 'wish_tag_links',
  'slug:category->>slug', 'pseudo:wisher->>pseudo',
].join(',')

const CACHE_MS = 60_000

function toPublicWish(row) {
  const images = [...(row.wish_images || [])].sort((a, b) => (b.is_cover ? 1 : 0) - (a.is_cover ? 1 : 0))
  const urgent = !!row.is_urgent && !!row.urgent_until && new Date(row.urgent_until) > new Date()
  return {
    ...row,
    pseudo: row.pseudo || 'Un wisher',
    images: images.map((i) => i.url).filter(Boolean),
    tags: (row.wish_tags || []).map((t) => t.tag).filter(Boolean),
    tagIds: (row.wish_tag_links || []).map((l) => l.tag_id),
    urgent,
  }
}

const useStore = create(() => ({ wishes: null, at: 0, uid: null, catalog: null }))

async function fetchWishes() {
  const { data, error } = await withTimeout(supabase
    .from('wishes_public')
    .select(COLUMNS)
    .eq('statut', 'en_attente')
    .gte('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false }))
  if (error) throw error
  let list = (data || []).map(toPublicWish)
  if (useAuthStore.getState().user) {
    const blocked = await getBlockedIds().catch(() => new Set())
    list = list.filter((w) => !blocked.has(String(w.wisher_id)))
  }
  // Les vœux mis en avant (option payante) passent en premier, puis les récents.
  const rank = (w) => (w.is_sponsored || w.urgent ? 1 : 0)
  return list.sort((a, b) => rank(b) - rank(a))
}

export function usePublicWishes() {
  // La liste dépend du compte (utilisateurs bloqués) : on la recharge à la connexion.
  const uid = useAuthStore((s) => s.user?.id ?? null)
  const wishes = useStore((s) => (s.uid === uid ? s.wishes : null))
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const s = useStore.getState()
    if (s.wishes && s.uid === uid && Date.now() - s.at < CACHE_MS) return
    let alive = true
    fetchWishes()
      .then((list) => { if (alive) useStore.setState({ wishes: list, at: Date.now(), uid }) })
      .catch((err) => {
        console.error('[voeux publics]', err)
        if (alive) setError(true)
      })
    return () => { alive = false }
  }, [attempt, uid])

  return {
    wishes,
    error: error && !wishes,
    retry: () => { setError(false); setAttempt((n) => n + 1) },
  }
}

/** Un vœu précis. `undefined` = chargement, `null` = introuvable. */
export function usePublicWish(id) {
  const cached = useStore((s) => s.wishes?.find((w) => w.id === id))
  const [state, setState] = useState({ id: null, wish: undefined })

  useEffect(() => {
    if (cached) return
    let alive = true
    withTimeout(supabase.from('wishes_public').select(COLUMNS).eq('id', id).maybeSingle())
      .then(({ data, error }) => {
        if (!alive) return
        const visible = !error && data && ['en_attente', 'en_cours', 'realise'].includes(data.statut)
        setState({ id, wish: visible ? toPublicWish(data) : null })
      })
      .catch(() => { if (alive) setState({ id, wish: null }) })
    return () => { alive = false }
  }, [id, cached])

  return cached || (state.id === id ? state.wish : undefined)
}

/** Mots-clés du catalogue, rangés par catégorie : { slug: [{ id, label }] }. */
export function usePublicCatalog() {
  const catalog = useStore((s) => s.catalog)

  useEffect(() => {
    if (useStore.getState().catalog) return
    Promise.all([
      withTimeout(supabase.from('categories').select('id, slug')),
      withTimeout(supabase.from('tags').select('id, label').eq('is_active', true)),
      withTimeout(supabase.from('category_tags').select('category_id, tag_id, is_suggested_primary, sort_order')),
    ]).then(([cats, tags, links]) => {
      if (cats.error || tags.error || links.error) return
      const slugs = new Map(cats.data.map((c) => [c.id, c.slug]))
      const labels = new Map(tags.data.map((t) => [t.id, t.label]))
      const out = {}
      const sorted = [...links.data].sort((a, b) =>
        (b.is_suggested_primary ? 1 : 0) - (a.is_suggested_primary ? 1 : 0) || a.sort_order - b.sort_order)
      for (const l of sorted) {
        const slug = slugs.get(l.category_id)
        const label = labels.get(l.tag_id)
        if (slug && label) (out[slug] ||= []).push({ id: l.tag_id, label })
      }
      useStore.setState({ catalog: out })
    }).catch(() => { /* sans catalogue, la page marche : seules les suggestions manquent */ })
  }, [])

  return catalog || {}
}

/** Filtres de /voeux, gardés en mémoire pour les retrouver au retour d'un vœu. */
export const usePublicFilters = create((set) => ({
  q: '', cat: '', tag: null, city: null, radius: 100, scroll: 0,
  fav: false, // « Mes favoris » : tous les favoris en ligne, sans limite de distance
  homeFor: null, // compte dont la ville a déjà été proposée
  // Choisir une ville ou un rayon fait quitter les favoris, qui n'en tiennent pas compte.
  set: (patch) => set('city' in patch || 'radius' in patch ? { fav: false, ...patch } : patch),
  reset: () => set({ q: '', cat: '', tag: null, city: null, radius: 100, fav: false }),
}))
