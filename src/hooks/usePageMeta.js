import { useEffect } from 'react'

/** Titre de l'onglet et description de la page, remis en place en la quittant. */
export default function usePageMeta(title, description) {
  useEffect(() => {
    if (!title) return
    const previousTitle = document.title
    document.title = title
    let tag = document.querySelector('meta[name="description"]')
    const created = !tag
    if (created) {
      tag = document.createElement('meta')
      tag.name = 'description'
      document.head.appendChild(tag)
    }
    const previous = tag.content
    if (description) tag.content = description
    return () => {
      document.title = previousTitle
      if (created) tag.remove()
      else tag.content = previous
    }
  }, [title, description])
}
