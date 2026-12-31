import type { ReactNode } from "react"
import "./data.css"

export type SummaryCardProps = {
  icon: ReactNode
  label: string
  value: string | number
}

export function SummaryCard({ icon, label, value }: SummaryCardProps) {
  return (
    <article className="dm-summary-card">
      <span className="dm-summary-card__icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </article>
  )
}
