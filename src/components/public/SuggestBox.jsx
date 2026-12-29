import { useEffect, useId, useRef, useState } from 'react'

/**
 * Champ texte avec liste de suggestions (clavier : flèches, Entrée, Échap).
 * `groups` : [{ title, items: [{ key, node, onPick }] }]
 */
export default function SuggestBox({ className, icon, label, placeholder, value, onChange, onFocus, onBlur, groups, emptyText, inputRef, children }) {
  const id = useId()
  const box = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const items = groups.flatMap((g) => g.items)
  const current = active < items.length ? active : -1

  useEffect(() => {
    if (!open) return
    const outside = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  function pick(item) {
    item.onPick()
    setOpen(false)
    setActive(-1)
    box.current?.querySelector('input')?.blur()
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') { setOpen(false); return }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      if (!items.length) return
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive(current < 0 ? (step > 0 ? 0 : items.length - 1) : (current + step + items.length) % items.length)
    } else if (e.key === 'Enter') {
      if (open && current >= 0) pick(items[current])
      else { setOpen(false); e.currentTarget.blur() }
    }
  }

  return (
    <div ref={box} className={`pv-seg ${className}`} onBlur={(e) => {
      if (!box.current?.contains(e.relatedTarget)) { setOpen(false); onBlur?.() }
    }}>
      {icon}
      <input ref={inputRef} type="text" role="combobox" aria-label={label} aria-expanded={open} aria-controls={id}
        aria-autocomplete="list" aria-activedescendant={open && current >= 0 ? `${id}-${current}` : undefined}
        placeholder={placeholder} value={value} autoComplete="off" enterKeyHint="search"
        onChange={(e) => { onChange(e.target.value); setActive(-1); setOpen(true) }}
        onFocus={(e) => { onFocus?.(e); setOpen(true) }}
        onKeyDown={onKeyDown} />
      {children}
      {open && (items.length > 0 || emptyText) && (
        /* preventDefault : garde le focus dans le champ pendant le clic */
        <div className="pv-sug" id={id} role="listbox" aria-label={label} onMouseDown={(e) => e.preventDefault()}>
          {items.length === 0 && <h4>{emptyText}</h4>}
          {groups.filter((g) => g.items.length).map((g) => (
            <div key={g.title || 'liste'}>
              {g.title && <h4>{g.title}</h4>}
              {g.items.map((item) => {
                const i = items.indexOf(item)
                return (
                  <div key={item.key} id={`${id}-${i}`} role="option" aria-selected={i === current} className="pv-opt" onClick={() => pick(item)}>
                    {item.node}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
