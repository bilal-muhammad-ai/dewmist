import type { ReactNode } from "react"
import "./page-header.css"

export type PageHeaderProps = {
  title: string
  subtitle?: string
  action?: ReactNode
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="dm-page-header">
      <div className="dm-page-header__copy">
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {action ? <div className="dm-page-header__action">{action}</div> : null}
    </header>
  )
}
