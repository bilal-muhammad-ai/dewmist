import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Icon } from "../icons/Icon"
import "./data.css"

export type RowAction = {
  key: string
  label: string
  danger?: boolean
  onSelect: () => void
}

export function RowActionsMenu({ actions, label }: { actions: RowAction[]; label: string }) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (!open || !toggleRef.current) return
    const rect = toggleRef.current.getBoundingClientRect()
    const menuWidth = 140
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8))
    setCoords({ top: rect.bottom + 4, left })
  }, [open])

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target as Node
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    function handleReposition() {
      setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    window.addEventListener("resize", handleReposition)
    window.addEventListener("scroll", handleReposition, true)
    return () => {
      document.removeEventListener("mousedown", handleClick)
      window.removeEventListener("resize", handleReposition)
      window.removeEventListener("scroll", handleReposition, true)
    }
  }, [])

  return (
    <div className="dm-row-actions" ref={rootRef}>
      <button
        ref={toggleRef}
        type="button"
        className="dm-row-actions__toggle"
        aria-label={label}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="more" size={18} />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="dm-row-actions__menu dm-row-actions__menu--portal"
            style={{ top: coords.top, left: coords.left }}
          >
            {actions.map((action) => (
              <button
                type="button"
                key={action.key}
                className={action.danger ? "is-danger" : ""}
                onClick={() => {
                  setOpen(false)
                  action.onSelect()
                }}
              >
                {action.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}
