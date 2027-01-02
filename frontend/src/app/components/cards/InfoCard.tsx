import type { ReactNode } from "react"
import "./cards.css"

export type InfoCardItem = {
  label: string
  value: ReactNode
}

export type InfoCardProps = {
  title: string
  icon?: ReactNode
  items: InfoCardItem[]
}

export function InfoCard({ title, icon, items }: InfoCardProps) {
  return (
    <article className="dm-info-card">
      <header className="dm-info-card__header">
        {icon ? <span className="dm-info-card__icon">{icon}</span> : null}
        <h2>{title}</h2>
      </header>
      <dl className="dm-info-card__list">
        {items.map((item) => (
          <div key={item.label} className="dm-info-card__row">
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}
