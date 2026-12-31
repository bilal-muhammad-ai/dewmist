import { useEffect, useState, type ReactNode } from "react"
import { logoutRequest } from "../../auth/authApi"
import { clearSession, getStoredToken, getStoredUser } from "../../auth/session"
import { currentPath, navigate } from "../../navigation"
import { Sidebar } from "../navigation/Sidebar"
import { Topbar } from "../navigation/Topbar"
import "../navigation/dashboard.css"

export type AppShellProps = {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [path, setPath] = useState(currentPath())
  const [expanded, setExpanded] = useState<string[]>([])
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const user = getStoredUser()

  useEffect(() => {
    const syncPath = () => setPath(currentPath())
    window.addEventListener("popstate", syncPath)
    return () => window.removeEventListener("popstate", syncPath)
  }, [])

  function go(nextPath: string) {
    navigate(nextPath)
    setPath(nextPath)
    setMobileOpen(false)
  }

  function toggleGroup(key: string) {
    setExpanded((value) => (value.includes(key) ? value.filter((entry) => entry !== key) : [...value, key]))
  }

  async function handleLogout() {
    const token = getStoredToken()
    if (token) {
      try {
        await logoutRequest(token)
      } catch {
        /* Clear local session regardless. */
      }
    }
    clearSession()
    navigate("/login")
  }

  const sidebarProps = {
    user,
    path,
    expanded,
    collapsed,
    onToggleGroup: toggleGroup,
    onNavigate: go,
    onLogout: handleLogout,
  }

  return (
    <div className={`dm-app ${collapsed ? "sidebar-collapsed" : ""}`} dir="rtl">
      <aside className="dm-sidebar">
        <Sidebar {...sidebarProps} />
      </aside>
      {mobileOpen && <button className="dm-mobile-backdrop" aria-label="مینو بند کریں" onClick={() => setMobileOpen(false)} />}
      <aside className={`dm-mobile-drawer ${mobileOpen ? "is-open" : ""}`}>
        <Sidebar {...sidebarProps} mobile onCloseMobile={() => setMobileOpen(false)} />
      </aside>
      <div className="dm-main">
        <Topbar user={user} onOpenMobile={() => setMobileOpen(true)} onToggleCollapsed={() => setCollapsed((value) => !value)} />
        <main className="dm-content">{children}</main>
      </div>
    </div>
  )
}
