import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { usePublicCatalog, usePublicFilters, usePublicWishes } from '../../hooks/usePublicWishes'
import usePageMeta from '../../hooks/usePageMeta'
import useMakeWish from '../../hooks/useMakeWish'
import { useFavorites } from '../../hooks/useFavorites'
import useAuthStore from '../../store/authStore'
import { distanceKm, distanceLabel } from '../../lib/geo'
import { communeAt, searchCommunes } from '../../lib/communes'
import { fold, searchable } from '../../lib/publicWishFormat'
import { CATEGORY_COLORS, CATEGORY_ICONS, CATEGORY_LABELS } from '../../lib/categoryIcons'
import PublicHeader from '../../components/public/PublicHeader'
import PublicWishCard, { WishCardSkeleton } from '../../components/public/PublicWishCard'
import SuggestBox from '../../components/public/SuggestBox'
import SpaceTag from '../../components/desktop/SpaceTag'
import MakeWishBanner from '../../components/desktop/MakeWishBanner'
import { ChevronIcon, CloseIcon, GridIcon, LocateIcon, PinIcon, SearchIcon } from '../../components/public/icons'
import '../../components/public/public.css'
import PublicFooter from '../../components/public/PublicFooter'

const SLUGS = Object.keys(CATEGORY_LABELS)
const STEPS = [1, 2, 5, 10, 20, 50, 100] // 100 = illimité, comme dans l'app
const radiusLabel = (r) => (r >= 100 ? 'Illimité' : `${r} km`)
const DEFAULT_CITY_RADIUS = 50
const MENU_SIZE = 9

const startsWord = (text, q) => fold(text).split(/[\s'’(/-]+/).some((w) => w.startsWith(q)) || fold(text).startsWith(q)

// « st jean » doit garder « Saint-Jean » : on ne compare que le premier mot utile.
const matchesCity = (nom, text) => {
  const word = fold(text).split(/[\s'’-]+/).filter((w) => w && !['st', 'ste', 'saint', 'sainte'].includes(w))[0]
  return !word || fold(nom).includes(word)
}

function Highlight({ text, q }) {
  const i = q ? fold(text).indexOf(q) : -1
  if (i < 0) return text
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>
}

function CategoryBadge({ slug, size = 20 }) {
  const Icon = CATEGORY_ICONS[slug]
  const c = CATEGORY_COLORS[slug]
  return <span className="pv-ic" style={{ background: c?.tint, color: c?.deep }}>{Icon && <Icon size={size} />}</span>
}

/** Page publique /voeux : tous les vœux en ligne, consultables sans compte. */
export default function Voeux() {
  const navigate = useNavigate()
  const { wishes, error, retry } = usePublicWishes()
  const catalog = usePublicCatalog()
  const { q, cat, tag, city, radius, fav, set, reset } = usePublicFilters()
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const { favoriteIds } = useFavorites()
  const onlyFavs = fav && !!user
  const { makeWish, modal } = useMakeWish()
  const main = useRef(null)
  const cityInput = useRef(null)
  const catWrap = useRef(null)
  const [menu, setMenu] = useState(null) // { slug, left }
  const [cityText, setCityTextState] = useState(null) // null = affiche la ville choisie
  // Saisie en cours, lisible au moment de quitter le champ ; `search` annule une
  // recherche encore en route dès que la personne fait autre chose.
  const cityDraft = useRef({ text: null, search: 0 })
  const [found, setFound] = useState({ text: '', list: [], failed: false }) // communes trouvées
  usePageMeta(
    'Les vœux près de chez vous | Wish Maker',
    "Bricolage, cours, transport, garde d'animaux… Découvrez les vœux publiés près de chez vous et réalisez-les.",
  )

  // Personne connectée : on part de sa ville, une seule fois (elle peut la changer
  // ou la retirer). À la déconnexion, on ne la laisse pas au visiteur suivant.
  useEffect(() => {
    const f = usePublicFilters.getState()
    if (!user) {
      if (f.homeFor) { f.reset(); f.set({ homeFor: null }) }
      return
    }
    if (f.homeFor === user.id || profile?.id !== user.id) return
    const home = profile.ville && profile.latitude != null && profile.longitude != null
    f.set({
      homeFor: user.id,
      ...(home && !f.city ? { city: { nom: profile.ville, lat: profile.latitude, lng: profile.longitude }, radius: DEFAULT_CITY_RADIUS } : {}),
    })
  }, [user, profile])

  // Retrouve la position dans la liste au retour d'un vœu.
  useEffect(() => {
    const el = main.current
    if (el && usePublicFilters.getState().scroll) el.scrollTop = usePublicFilters.getState().scroll
    return () => { usePublicFilters.setState({ scroll: el?.scrollTop || 0 }) }
  }, [])

  useEffect(() => {
    if (!cityText || cityText.trim().length < 2) return
    const ctrl = new AbortController()
    const timer = setTimeout(() => {
      searchCommunes(cityText, ctrl.signal)
        .then((list) => setFound({ text: cityText, list, failed: false }))
        .catch(() => { if (!ctrl.signal.aborted) setFound({ text: cityText, list: [], failed: true }) })
    }, 200)
    return () => { clearTimeout(timer); ctrl.abort() }
  }, [cityText])

  const favorites = useMemo(() => (wishes || []).filter((w) => favoriteIds.has(w.id)), [wishes, favoriteIds])

  // Favoris, ou vœux dans le rayon choisi, avant les autres filtres (sert aux compteurs).
  const near = useMemo(() => {
    if (!wishes) return []
    if (onlyFavs) return favorites
    if (!city || radius >= 100) return wishes
    return wishes.filter((w) => w.latitude != null && distanceKm(city.lat, city.lng, w.latitude, w.longitude) <= radius)
  }, [wishes, city, radius, onlyFavs, favorites])

  const tagCounts = useMemo(() => {
    const m = new Map()
    for (const w of near) for (const id of w.tagIds) m.set(`${w.slug}:${id}`, (m.get(`${w.slug}:${id}`) || 0) + 1)
    return m
  }, [near])
  const countOf = (slug, id) => tagCounts.get(`${slug}:${id}`) || 0

  const tagLabels = useMemo(() => new Map(Object.values(catalog).flat().map((t) => [t.id, t.label])), [catalog])

  const results = useMemo(() => {
    const words = searchable(q).split(/\s+/).filter(Boolean)
    return near.filter((w) => {
      if (cat && w.slug !== cat) return false
      if (tag && !w.tagIds.includes(tag.id)) return false
      if (!words.length) return true
      const text = searchable([w.titre, w.description, w.ville, CATEGORY_LABELS[w.slug], ...w.tags, ...w.tagIds.map((id) => tagLabels.get(id))].join(' '))
      return words.every((word) => text.includes(word))
    })
  }, [near, cat, tag, q, tagLabels])

  // Mots-clés d'une catégorie : ceux qui ont des vœux d'abord, puis les principaux.
  const menuTags = (slug) => [...(catalog[slug] || [])]
    .sort((a, b) => countOf(slug, b.id) - countOf(slug, a.id)).slice(0, MENU_SIZE)

  function chooseCategory(slug) {
    set({ cat: slug, tag: null })
    setMenu(null)
  }
  function chooseTag(slug, t) {
    set({ cat: slug, tag: t, q: '' })
    setMenu(null)
  }
  function setCityText(text) {
    cityDraft.current = { text, search: cityDraft.current.search + 1 }
    setCityTextState(text)
  }
  // Ville tapée sans choisir de suggestion (Entrée, ou clic ailleurs) : on prend
  // la première commune qui correspond. Champ vidé : on retire la ville.
  async function commitCity() {
    const { text, search } = cityDraft.current
    if (text === null) return
    if (!text.trim()) { clearCity(); return }
    try {
      const [first] = await searchCommunes(text)
      if (cityDraft.current.search !== search) return
      if (first) { chooseCity(first); return }
      toast.error('Ville introuvable')
    } catch {
      if (cityDraft.current.search !== search) return
      toast.error('Recherche de ville indisponible, réessayez')
    }
    setCityText(null)
  }
  function chooseCity(c) {
    set({ city: c, radius: city ? radius : DEFAULT_CITY_RADIUS })
    setCityText(null)
  }
  function clearCity() {
    set({ city: null, radius: 100 })
    setCityText(null)
  }
  function locate() {
    if (!navigator.geolocation) { toast.error("La localisation n'est pas disponible"); return }
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const c = await communeAt(coords.latitude, coords.longitude)
        if (!c) throw new Error('commune introuvable')
        chooseCity(c)
      } catch { toast.error('Ville introuvable, saisissez-la à la main') }
    }, () => toast.error("Impossible d'obtenir votre position"), { maximumAge: 60000, timeout: 10000 })
  }

  function openMenu(slug, button) {
    if (!slug || !catalog[slug]?.length || !window.matchMedia('(min-width: 801px)').matches) { setMenu(null); return }
    const left = button.offsetLeft + button.offsetWidth / 2 - 165
    setMenu({ slug, left: Math.max(0, Math.min(catWrap.current.clientWidth - 330, left)) })
  }

  // ── Suggestions de recherche ──
  const fq = fold(q.trim())
  const tagItem = (slug, t) => ({
    key: `t-${slug}-${t.id}`,
    onPick: () => chooseTag(slug, t),
    node: <><CategoryBadge slug={slug} /><span><Highlight text={t.label} q={fq} /><small>dans {CATEGORY_LABELS[slug]}</small></span></>,
  })
  function searchGroups() {
    const pairs = SLUGS.flatMap((slug) => (catalog[slug] || []).map((t) => [slug, t]))
      .sort((a, b) => countOf(b[0], b[1].id) - countOf(a[0], a[1].id))
    if (!fq) {
      return [{ title: 'En ce moment', items: pairs.filter(([s, t]) => countOf(s, t.id)).slice(0, 6).map(([s, t]) => tagItem(s, t)) }]
    }
    return [
      {
        title: 'Suggestions',
        items: [
          ...SLUGS.filter((s) => startsWord(CATEGORY_LABELS[s], fq)).slice(0, 2).map((s) => ({
            key: `c-${s}`,
            onPick: () => { set({ q: '' }); chooseCategory(s) },
            node: <><CategoryBadge slug={s} /><span><Highlight text={CATEGORY_LABELS[s]} q={fq} /><small>Catégorie</small></span></>,
          })),
          ...pairs.filter(([, t]) => startsWord(t.label, fq)).slice(0, 4).map(([s, t]) => tagItem(s, t)),
        ],
      },
      {
        title: 'Vœux',
        items: (wishes || []).filter((w) => searchable(w.titre).includes(searchable(q.trim()))).slice(0, 3).map((w) => ({
          key: `w-${w.id}`,
          onPick: () => navigate(`/voeux/${w.id}`),
          node: <><CategoryBadge slug={w.slug} /><span><Highlight text={w.titre} q={fq} /><small>{w.ville}</small></span></>,
        })),
      },
    ]
  }

  const cityItems = [
    ...(!cityText ? [{ key: 'loc', onPick: locate, node: <><LocateIcon /><span>Autour de moi</span></> }] : []),
    ...(!cityText && city ? [{ key: 'all', onPick: clearCity, node: <><GridIcon /><span>Toutes les villes</span></> }] : []),
    ...(cityText && cityText.trim().length >= 2 ? found.list.filter((c) => /^\d/.test(cityText.trim()) || matchesCity(c.nom, cityText)).map((c) => ({
      key: `${c.nom}-${c.dep}-${c.lat}`,
      onPick: () => chooseCity(c),
      node: <><PinIcon /><span><Highlight text={c.nom} q={fold(cityText.trim())} /> ({c.dep})</span></>,
    })) : []),
  ]

  const cityHint = !cityText || cityText.trim().length < 2 ? ''
    : found.text !== cityText ? 'Recherche…'
      : found.failed ? 'Recherche indisponible, réessayez' : 'Aucune ville trouvée'

  const step = Math.max(0, STEPS.indexOf(radius))
  const pct = (step / (STEPS.length - 1)) * 100
  const filtered = q || cat || tag || city

  return (
    <div className={`pv-page public-fixed-page ${user ? 'pv-desk' : ''}`}>
      <PublicHeader />
      <main ref={main}>
        <div className="pv-top">
          <div className="pv-wrap">
            {user && <SpaceTag space="maker" />}
            <h1>Les vœux près de chez {user ? 'toi' : 'vous'}</h1>

            <div className="pv-search">
              <SuggestBox className="q" icon={<SearchIcon size={20} stroke={2.1} />} label="Que cherchez-vous ?" placeholder="Que cherchez-vous ?"
                value={q} onChange={(v) => set({ q: v })} groups={searchGroups()} emptyText={fq ? 'Aucune suggestion pour cette recherche' : ''}>
                {q && <button type="button" className="pv-clear" aria-label="Effacer la recherche" onMouseDown={(e) => e.preventDefault()} onClick={() => set({ q: '' })}><CloseIcon size={15} stroke={2.4} /></button>}
              </SuggestBox>

              <SuggestBox className="city" icon={<PinIcon size={20} />} label="Ville" placeholder="Votre ville" inputRef={cityInput}
                value={cityText ?? city?.nom ?? ''} onChange={setCityText}
                onFocus={(e) => e.target.select()} onBlur={commitCity}
                groups={[{ items: cityItems }]} emptyText={cityHint}>
                {(cityText ?? city?.nom) && <button type="button" className="pv-clear" aria-label="Effacer la ville" onMouseDown={(e) => e.preventDefault()} onClick={clearCity}><CloseIcon size={15} stroke={2.4} /></button>}
              </SuggestBox>

              <div className={`pv-seg dist ${city ? '' : 'pv-nocity'}`} onClick={city ? undefined : () => cityInput.current?.focus()}>
                <div className="pv-dist"><span>{city ? 'Dans un rayon de' : 'Distance'}</span><b>{city ? radiusLabel(radius) : 'Toute la France'}</b></div>
                <input type="range" className="pv-range stepped-slider appearance-none" min={0} max={STEPS.length - 1} step={1} value={step}
                  disabled={!city} aria-label="Distance" aria-valuetext={radiusLabel(radius)}
                  onChange={(e) => set({ radius: STEPS[Number(e.target.value)] })}
                  style={{ background: `linear-gradient(to right, #5B6BF5 0%, #9B59F5 ${pct}%, #E5E5EA ${pct}%)` }} />
              </div>
            </div>

            <div className="pv-catwrap" ref={catWrap} onMouseLeave={() => setMenu(null)}
              onKeyDown={(e) => { if (e.key === 'Escape') setMenu(null) }}
              onBlur={(e) => { if (!catWrap.current?.contains(e.relatedTarget)) setMenu(null) }}>
              <div className="pv-cats">
                <button type="button" className="pv-cat" aria-pressed={!cat} style={cat ? undefined : { color: '#5B6BF5' }}
                  onMouseEnter={() => setMenu(null)} onClick={() => chooseCategory('')}>
                  <i style={cat ? { background: '#fff', color: '#5B6BF5', boxShadow: 'inset 0 0 0 1.5px #E3E5FA' } : { background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)', color: '#fff' }}><GridIcon size={26} stroke={1.85} /></i>
                  <span>Tout voir</span>
                </button>
                {SLUGS.map((slug) => {
                  const on = cat === slug
                  const Icon = CATEGORY_ICONS[slug]
                  const c = CATEGORY_COLORS[slug]
                  return (
                    <button key={slug} type="button" className="pv-cat" aria-pressed={on} aria-expanded={menu?.slug === slug}
                      style={on ? { color: c.deep } : undefined}
                      onMouseEnter={(e) => openMenu(slug, e.currentTarget)}
                      onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); openMenu(slug, e.currentTarget) } }}
                      onClick={() => chooseCategory(on ? '' : slug)}>
                      <i style={on ? { background: c.grad, color: '#fff' } : { background: c.tint, color: c.deep }}><Icon size={27} /></i>
                      <span>{CATEGORY_LABELS[slug]}<ChevronIcon size={13} stroke={2.4} /></span>
                    </button>
                  )
                })}
              </div>
              {menu && (
                <div className="pv-mega" style={{ left: menu.left }}>
                  <div>
                    <button type="button" onClick={() => chooseCategory(menu.slug)}>
                      <span>Tout « {CATEGORY_LABELS[menu.slug]} »</span>
                      <em style={{ background: CATEGORY_COLORS[menu.slug].tint, color: CATEGORY_COLORS[menu.slug].deep }}>{near.filter((w) => w.slug === menu.slug).length}</em>
                    </button>
                    {menuTags(menu.slug).map((t) => {
                      const n = countOf(menu.slug, t.id)
                      return (
                        <button key={t.id} type="button" onClick={() => chooseTag(menu.slug, t)}>
                          <span>{t.label}</span>
                          {n > 0 && <em style={{ background: CATEGORY_COLORS[menu.slug].tint, color: CATEGORY_COLORS[menu.slug].deep }}>{n}</em>}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pv-wrap pv-results">
          <div className="pv-rh">
            <h2 aria-live="polite">{wishes ? `${results.length} ${onlyFavs
              ? (results.length > 1 ? 'vœux en favoris' : 'vœu en favori')
              : (results.length > 1 ? 'vœux trouvés' : 'vœu trouvé')}` : error ? '' : 'Chargement des vœux…'}</h2>
            {(user || cat || tag) && (
              <div className="pv-filters">
                {tag && <button type="button" aria-label={`Retirer ${tag.label}`} onClick={() => set({ tag: null })}>{tag.label}<CloseIcon size={13} stroke={2.4} /></button>}
                {cat && <button type="button" aria-label={`Retirer ${CATEGORY_LABELS[cat]}`} onClick={() => set({ cat: '', tag: null })}>{CATEGORY_LABELS[cat]}<CloseIcon size={13} stroke={2.4} /></button>}
                {user && wishes && (
                  <button type="button" className="fav" aria-pressed={onlyFavs} onClick={() => set(onlyFavs ? { fav: false } : { fav: true, q: '', cat: '', tag: null })}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill={onlyFavs ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                    Mes favoris{favorites.length > 0 && ` (${favorites.length})`}
                  </button>
                )}
              </div>
            )}
          </div>

          {cat && (
            <div className="pv-kw">
              {menuTags(cat).map((t) => (
                <button key={t.id} type="button" aria-pressed={tag?.id === t.id} onClick={() => set({ tag: tag?.id === t.id ? null : t })}>{t.label}</button>
              ))}
            </div>
          )}

          {error ? (
            <div className="pv-empty"><b>Les vœux ne s'affichent pas</b>Vérifiez votre connexion, puis réessayez.
              <div><button type="button" className="pv-cta" onClick={retry}>Réessayer</button></div></div>
          ) : !wishes ? (
            <div className="pv-grid">{Array.from({ length: 8 }, (_, i) => <WishCardSkeleton key={i} />)}</div>
          ) : results.length ? (
            <div className="pv-grid">
              {results.map((w) => (
                <PublicWishCard key={w.id} wish={w} distance={city ? distanceLabel(city.lat, city.lng, w.latitude, w.longitude) : null} />
              ))}
            </div>
          ) : onlyFavs && !favorites.length ? (
            <div className="pv-empty"><b>Aucun favori pour le moment</b>Clique sur le cœur d'un vœu pour le retrouver ici.
              <div><button type="button" className="pv-cta" onClick={() => set({ fav: false })}>Voir tous les vœux</button></div></div>
          ) : (
            <div className="pv-empty"><b>Aucun vœu ici pour le moment</b>Élargissez votre recherche, ou soyez le premier à faire un vœu.
              {filtered && <div><button type="button" className="pv-cta" onClick={reset}>Voir tous les vœux</button></div>}</div>
          )}
          {user && <MakeWishBanner slim title="Et toi, de quoi as-tu besoin ?" onClick={makeWish} />}
        </div>
        <PublicFooter />
      </main>
      {user && modal}
    </div>
  )
}
