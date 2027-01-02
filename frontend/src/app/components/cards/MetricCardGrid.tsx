import type { ReactNode } from "react"
import "./cards.css"

export function MetricCardGrid({ children }: { children: ReactNode }) {
  return <section className="dm-metric-grid">{children}</section>
}
