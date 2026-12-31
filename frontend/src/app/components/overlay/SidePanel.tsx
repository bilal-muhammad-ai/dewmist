import type { ReactNode } from "react"
import { Icon } from "../icons/Icon"
import "./overlay.css"

export type SidePanelProps = {
  title: string
  open: boolean
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

export function SidePanel({ title, open, closeLabel, onClose, children }: SidePanelProps) {
  if (!open) {
    return null
  }

  return (
    <div className="dm-overlay" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <aside className="dm-side-panel" onClick={(event) => event.stopPropagation()}>
        <div className="dm-overlay__header">
          <h2>{title}</h2>
          <button type="button" className="dm-overlay__close" onClick={onClose} aria-label={closeLabel}>
            <Icon name="close" size={16} />
          </button>
        </div>
        {children}
      </aside>
    </div>
  )
}
