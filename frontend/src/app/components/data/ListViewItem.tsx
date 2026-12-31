import type { ReactNode } from "react"
import "./data.css"

export type ListViewItemProps = {
  title: string
  subtitle?: string
  meta?: string
  badge?: ReactNode
  selected: boolean
  selectLabel: string
  actions?: ReactNode
  onToggle: () => void
}

export function ListViewItem({
  title,
  subtitle,
  meta,
  badge,
  selected,
  selectLabel,
  actions,
  onToggle,
}: ListViewItemProps) {
  return (
    <article className="dm-list-item">
      <div className="dm-list-item__top">
        <label>
          <input className="dm-check" type="checkbox" checked={selected} onChange={onToggle} aria-label={selectLabel} />
        </label>
        <div style={{ flex: 1 }}>
          <div className="dm-list-item__title">{title}</div>
          {subtitle ? <div className="dm-list-item__meta">{subtitle}</div> : null}
          {meta ? <div className="dm-list-item__meta">{meta}</div> : null}
        </div>
        {badge}
        {actions}
      </div>
    </article>
  )
}
