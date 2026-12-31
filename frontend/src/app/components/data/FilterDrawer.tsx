import type { ReactNode } from "react"
import { Button } from "../buttons/Button"
import { Icon } from "../icons/Icon"
import "../overlay/overlay.css"

export type FilterDrawerProps = {
  open: boolean
  title: string
  applyLabel: string
  clearLabel: string
  closeLabel: string
  onApply: () => void
  onClear: () => void
  onClose: () => void
  children: ReactNode
}

export function FilterDrawer({
  open,
  title,
  applyLabel,
  clearLabel,
  closeLabel,
  onApply,
  onClear,
  onClose,
  children,
}: FilterDrawerProps) {
  if (!open) {
    return null
  }

  return (
    <div className="dm-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dm-filter-drawer">
        <div className="dm-overlay__header">
          <h2>{title}</h2>
          <button type="button" className="dm-overlay__close" onClick={onClose} aria-label={closeLabel}>
            <Icon name="close" size={16} />
          </button>
        </div>
        <div className="dm-filter-drawer__fields">{children}</div>
        <div className="dm-overlay__actions">
          <Button variant="outline" onClick={onClear}>
            {clearLabel}
          </Button>
          <Button onClick={onApply}>{applyLabel}</Button>
        </div>
      </div>
    </div>
  )
}
