import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import Header from '../../../components/layout/Header'
import Button from '../../../components/ui/Button'
import CategoryFallback from '../../../components/ui/CategoryFallback'
import useDesktop from '../../../hooks/useDesktop'
import WishSteps from '../../../components/desktop/WishSteps'
import useWishFormStore from '../../../store/wishFormStore'
import { useCatalog } from '../../../hooks/useTags'

function StepProgress({ current, total = 4 }) {
  return (
    <div className="flex gap-2 px-5 pb-4">
      {Array.from({ length: total }).map((_, i) => {
        const isCompleted = i < current - 1
        const isCurrent = i === current - 1
        return (
          <div key={i} className="flex-1 h-1 rounded-full overflow-hidden bg-[#F0F0F0]">
            {isCompleted ? (
              <div
                className="h-full w-full rounded-full"
                style={{ background: 'linear-gradient(90deg,#5B6BF5,#9B59F5)' }}
              />
            ) : (
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg,#5B6BF5,#9B59F5)' }}
                initial={{ width: 0 }}
                animate={{ width: isCurrent ? '100%' : '0%' }}
                transition={{ duration: 0.3 }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function Step2() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const desktop = useDesktop()
  const { images, setImages, category_id } = useWishFormStore()
  const { categories } = useCatalog()
  const inputRef = useRef()
  const categorySlug = categories.find((c) => c.id === category_id)?.slug
  // `processing` : nombre de fichiers en cours de traitement (modération+compression).
  // On l'utilise pour afficher des slots-spinner provisoires dans la grille,
  // pendant que NSFW.js charge le modèle (~40MB la 1ère fois sur 4G).
  const [processing, setProcessing] = useState(0)
  // Etape en cours pour l'UI : 'verify' (verification NSFW) | 'compress' (compression) | null
  const [stage, setStage] = useState(null)

  // Prewarm NSFW.js DECLENCHE PAR LE CLIC sur "Ajouter photo" uniquement.
  // L'user qui n'ajoute pas de photo ne telecharge JAMAIS les 40Mo. Le
  // download se fait en parallele de l'ouverture du file picker iOS (1-2s)
  // et de la selection (3-5s) → quasi-transparent pour l'user normal.
  function handleAddPhotoClick() {
    import('../../../lib/moderationImage').then((m) => m.prewarmModerationModel?.())
    inputRef.current?.click()
  }

  async function handleFiles(e) {
    const files = Array.from(e.target.files)
    if (images.length + files.length > 5) {
      toast.error(t('wisher.create.step2.max5'))
      return
    }
    e.target.value = '' // reset tout de suite pour permettre re-sélection

    setProcessing(files.length)
    setStage('compress')
    try {
      // Compression côté client d'abord : photo iPhone 4 MB → ~200-300 KB.
      // La modération analyse ensuite l'image réduite (bien plus rapide que la
      // photo plein format, surtout sur iPhone).
      const { compressImage } = await import('../../../lib/imageCompression')
      const compressedFiles = await Promise.all(
        files.map(async (file) => {
          try {
            return await compressImage(file, { maxWidth: 1600, maxHeight: 1600, quality: 0.85 })
          } catch (err) {
            console.error('[step2] compression failed, using original:', err)
            return file
          }
        })
      )

      // Modération NSFW (bloque si illicite) sur les images compressées
      setStage('verify')
      const { moderateImages } = await import('../../../lib/moderationImage')
      const modResult = await moderateImages(compressedFiles)
      if (!modResult.isClean) {
        toast.error(modResult.reason || t('wisher.create.step2.image_invalide'))
        return
      }

      const newImages = compressedFiles.map((file, i) => ({
        id: `${Date.now()}-${i}`,
        file,
        preview: URL.createObjectURL(file),
        is_cover: images.length === 0 && i === 0,
        ordre: images.length + i,
      }))
      setImages([...images, ...newImages])
    } finally {
      setProcessing(0)
      setStage(null)
    }
  }

  function setCover(id) {
    setImages(images.map((img) => ({ ...img, is_cover: img.id === id })))
  }

  function remove(id) {
    const filtered = images.filter((img) => img.id !== id)
    // Si on supprime la cover, on met la première comme cover
    if (filtered.length > 0 && !filtered.some((img) => img.is_cover)) {
      filtered[0].is_cover = true
    }
    setImages(filtered)
  }

  const photos = (
    <>
        <div className="pv-photos grid grid-cols-3 gap-3">
          {/* Prévisualisation icône = ce qu'on verra si pas de photo.
              La catégorie est dérivée des mots-clés à l'étape 4, donc à ce
              stade on affiche un placeholder générique (sparkle ✨ sur
              gradient violet par défaut). */}
          {images.length === 0 && !desktop && (
            <div className="relative aspect-square rounded-2xl overflow-hidden">
              <CategoryFallback slug={categorySlug} iconSize={36} />
              <div className="absolute bottom-1.5 inset-x-0 text-center">
                <span className="text-[9px] font-medium text-white/80 bg-black/20 px-2 py-0.5 rounded-full">
                  {t('wisher.create.step2.apercu_sans')}
                </span>
              </div>
            </div>
          )}

          <AnimatePresence>
            {images.map((img) => (
              <motion.div
                key={img.id}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                className="relative aspect-square rounded-2xl overflow-hidden bg-[#F5F5F7]"
              >
                <img src={img.preview} alt="" className="w-full h-full object-cover" />

                {/* Badge cover */}
                {img.is_cover && (
                  <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                    style={{ background: 'linear-gradient(135deg,#5B6BF5,#9B59F5)' }}>
                    {t('wisher.create.step2.cover')}
                  </div>
                )}

                {/* Actions overlay */}
                <div className="absolute inset-0 bg-black/20 flex items-end justify-between p-1.5">
                  {!img.is_cover && (
                    <button onClick={() => setCover(img.id)}
                      className="text-[10px] font-semibold bg-white/90 text-[#5B6BF5] px-2 py-1 rounded-full">
                      {t('wisher.create.step2.cover')}
                    </button>
                  )}
                  <button onClick={() => remove(img.id)}
                    className="ml-auto w-7 h-7 bg-white/90 rounded-full flex items-center justify-center">
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#E53E3E">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Slot-preview animé pour les fichiers en cours de traitement.
              Étape : 'verify' (vérification NSFW.js) puis 'compress' (compression).
              Le texte est clair, gros, et change selon l'étape pour rassurer l'user. */}
          {Array.from({ length: processing }).map((_, i) => (
            <div
              key={`processing-${i}`}
              className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-2 p-3 relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #EEF0FF, #F2E9FF)',
                border: '2px dashed #C5CBFF',
              }}
            >
              {/* Cercle gradient en rotation */}
              <div className="relative w-9 h-9">
                <svg className="animate-spin absolute inset-0" width="36" height="36" viewBox="0 0 36 36" fill="none">
                  <circle cx="18" cy="18" r="15" stroke="#D4DAFF" strokeWidth="3" fill="none"/>
                  <path d="M18 3 a15 15 0 0 1 0 30" stroke="url(#gradStage)" strokeWidth="3" strokeLinecap="round" fill="none"/>
                  <defs>
                    <linearGradient id="gradStage" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#5B6BF5"/>
                      <stop offset="100%" stopColor="#9B59F5"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div className="text-center">
                <p className="text-[11px] font-bold text-[#1A1A2E] leading-tight">
                  {stage === 'compress'
                    ? t('wisher.create.step2.compression') ?? 'Compression…'
                    : t('wisher.create.step2.verification') ?? 'Vérification…'}
                </p>
                <p className="text-[9px] text-[#8A8A9A] mt-0.5 leading-tight">
                  {stage === 'compress'
                    ? t('wisher.create.step2.compression_sub') ?? 'Optimisation pour le réseau'
                    : t('wisher.create.step2.verification_sub') ?? 'Analyse du contenu'}
                </p>
              </div>
            </div>
          ))}

          {/* Bouton ajouter — masqué pendant le processing pour éviter double upload */}
          {images.length < 5 && processing === 0 && (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleAddPhotoClick}
              className="aspect-square rounded-2xl border-2 border-dashed border-[#D0D0E0] bg-[#F5F5F7]
                flex flex-col items-center justify-center gap-1.5"
            >
              <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="#5B6BF5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M12 5v14M5 12h14" />
              </svg>
              <span className="text-[10px] font-medium text-[#8A8A9A]">{t('wisher.create.step2.ajouter')}</span>
            </motion.button>
          )}
        </div>

        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
    </>
  )

  if (desktop) {
    return (
      <WishSteps step={2} title={t('wisher.create.step2_titre')} intro={t('wisher.create.step2.intro')}
        footer={{
          label: images.length === 0 ? t('wisher.create.step2.passer') : t('common.continuer'),
          disabled: processing > 0,
          onClick: () => navigate('/wisher/create/3'),
        }}>
        {photos}
      </WishSteps>
    )
  }

  return (
    <div className="h-screen bg-white flex flex-col">
      <Header title={t('wisher.create.step2_titre')} onBack={() => navigate('/wisher/create/1')} />
      <StepProgress current={2} />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 flex flex-col px-5 pt-2 pb-10 gap-5"
      >
        <p className="text-sm text-[#8A8A9A]">
          {t('wisher.create.step2.intro')}
        </p>

        {/* Grille de photos */}
        {photos}

        <div className="mt-auto flex flex-col gap-3">
          <Button
            onClick={() => navigate('/wisher/create/3')}
            disabled={processing > 0}
          >
            {images.length === 0 ? t('wisher.create.step2.passer') : t('common.continuer')}
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
