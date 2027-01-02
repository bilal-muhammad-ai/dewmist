import type { ReactNode } from "react"
import "./cards.css"

export type MetricCardTone = "blue" | "green" | "amber" | "violet"

export type MetricCardProps = {
  icon: ReactNode
  label: string
  value: ReactNode
  tone?: MetricCardTone
}

export function MetricCard({ icon, label, value, tone = "blue" }: MetricCardProps) {
  return (
    <article className="dm-metric-card">
      <span className={`dm-metric-card__icon dm-metric-card__icon--${tone}`}>{icon}</span>
      <strong className="dm-metric-card__value">{value}</strong>
      <span className="dm-metric-card__label">{label}</span>
    </article>
  )
}
