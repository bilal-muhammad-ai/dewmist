import type { ReactNode } from "react"
import "./auth-layout.css"

type AuthLayoutProps = {
  branding: ReactNode
  children: ReactNode
}

export function AuthLayout({ branding, children }: AuthLayoutProps) {
  return (
    <div className="auth-layout">
      <section className="auth-layout__brand">{branding}</section>
      <section className="auth-layout__panel">{children}</section>
    </div>
  )
}
