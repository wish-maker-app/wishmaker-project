import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

function Arrow({ d, label, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="w-12 h-12 rounded-full bg-white/15 backdrop-blur flex items-center justify-center"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d={d} stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

/**
 * Photos en plein écran : on les fait défiler au doigt (défilement natif, une
 * photo à la fois) ou avec les flèches. À monter dans un <AnimatePresence>.
 *
 * @param {string[]} photos - adresses des photos
 * @param {number} start - photo affichée à l'ouverture
 */
export default function PhotoViewer({ photos, start = 0, onClose }) {
  const trackRef = useRef(null)
  const [index, setIndex] = useState(start)

  // Ouvre directement sur la photo touchée, sans défilement visible
  useLayoutEffect(() => {
    const track = trackRef.current
    track.scrollLeft = start * track.clientWidth
  }, [start])

  const handleScroll = () => {
    const { scrollLeft, clientWidth } = trackRef.current
    if (clientWidth) setIndex(Math.min(photos.length - 1, Math.max(0, Math.round(scrollLeft / clientWidth))))
  }

  const go = (step) => {
    const track = trackRef.current
    const next = (index + step + photos.length) % photos.length
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[961] bg-black/90 flex flex-col items-center justify-center"
    >
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute top-12 right-4 w-10 h-10 rounded-full bg-white/15 backdrop-blur flex items-center justify-center z-10"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      <p className="absolute top-14 left-0 right-0 text-center text-white/70 text-sm font-medium">
        {index + 1} / {photos.length}
      </p>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex w-full h-[70vh] overflow-x-auto overflow-y-hidden overscroll-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((url, i) => (
          <div key={i} className="w-full h-full shrink-0 snap-center snap-always flex items-center justify-center">
            <img src={url} alt={`Photo ${i + 1}`} draggable={false} className="max-w-[90vw] max-h-full object-contain rounded-2xl" />
          </div>
        ))}
      </div>

      {photos.length > 1 && (
        <div className="flex gap-4 mt-6">
          <Arrow d="M15 19l-7-7 7-7" label="Photo précédente" onClick={() => go(-1)} />
          <Arrow d="M9 5l7 7-7 7" label="Photo suivante" onClick={() => go(1)} />
        </div>
      )}
    </motion.div>
  )
}
