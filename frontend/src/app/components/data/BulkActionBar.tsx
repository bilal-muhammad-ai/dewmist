import type { ReactNode } from "react"
import "./data.css"

export function BulkActionBar({ label, action }: { label: string; action: ReactNode }) {
  return (
    <div className="dm-bulk-bar">
      <strong>{label}</strong>
      {action}
    </div>
  )
}
