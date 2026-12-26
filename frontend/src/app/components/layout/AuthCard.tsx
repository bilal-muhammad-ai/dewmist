import type { ReactNode } from "react"

type AuthCardProps = {
  children: ReactNode
}

export function AuthCard({ children }: AuthCardProps) {
  return <div className="auth-card">{children}</div>
}
