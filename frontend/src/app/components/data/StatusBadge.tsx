import "./data.css"

export type StatusBadgeProps = {
  label: string
  tone: "active" | "inactive"
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return <span className={`dm-status dm-status--${tone}`}>{label}</span>
}
