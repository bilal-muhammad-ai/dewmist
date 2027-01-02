import type { ReactNode } from "react"
import "./cards.css"

export type PlaceholderPanelProps = {
  icon?: ReactNode
  title: string
  message: string
}

export function PlaceholderPanel({ icon, title, message }: PlaceholderPanelProps) {
  return (
    <section className="dm-placeholder-panel">
      {icon ? <span className="dm-placeholder-panel__icon">{icon}</span> : null}
      <h2>{title}</h2>
      <p>{message}</p>
    </section>
  )
}
