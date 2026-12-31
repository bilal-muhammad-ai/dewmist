import type { ReactNode } from "react"
import "./data.css"

export function SummaryCardGrid({ children }: { children: ReactNode }) {
  return <section className="dm-summary-grid">{children}</section>
}
