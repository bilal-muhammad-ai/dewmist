import { useEffect, useState } from "react"
import { logoutRequest } from "./auth/authApi"
import { clearSession, getStoredToken, getStoredUser } from "./auth/session"
import { currentPath, navigate } from "./navigation"
import { menuItems, type MenuItem } from "./config/menuItems"
import { Icon } from "./components/icons/Icon"
import logoUrl from "../assets/images/dewmist-logo.webp"
import "./components/navigation/dashboard.css"

type HealthState = "checking" | "ok" | "error"

function NavEntry({ item, activePath, expanded, onToggle, onNavigate, collapsed = false }: {
  item: MenuItem; activePath: string; expanded: boolean; onToggle: () => void; onNavigate: (path: string) => void; collapsed?: boolean
}) {
  const hasChildren = Boolean(item.children?.length)
  const active = item.path === activePath || Boolean(item.children?.some((child) => child.path === activePath))
  return <div className="dm-nav-group">
    <button type="button" className={`dm-nav-item ${active ? "is-active" : ""}`} onClick={() => hasChildren ? onToggle() : item.path && onNavigate(item.path)} title={collapsed ? item.label : undefined} aria-expanded={hasChildren ? expanded : undefined}>
      <span className="dm-nav-icon"><Icon name={item.icon}/></span>
      {!collapsed && <span className="dm-nav-label">{item.label}</span>}
      {!collapsed && hasChildren && <span className={`dm-nav-chevron ${expanded ? "is-open" : ""}`}><Icon name="chevron" size={17}/></span>}
    </button>
    {!collapsed && hasChildren && expanded && <div className="dm-submenu">
      {item.children!.map((child) => <button type="button" key={child.path} className={`dm-submenu-item ${activePath === child.path ? "is-active" : ""}`} onClick={() => child.path && onNavigate(child.path)}><span className="dm-submenu-dot"/>{child.label}</button>)}
    </div>}
  </div>
}

export function HomePage() {
  const [health, setHealth] = useState<HealthState>("checking")
  const [path, setPath] = useState(currentPath())
  const [expanded, setExpanded] = useState<string[]>([])
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const user = getStoredUser()

  useEffect(() => {
    let cancelled = false
    fetch("/health").then(async (response) => {
      if (!response.ok) throw new Error(`Health check failed with ${response.status}`)
      const payload = (await response.json()) as { status?: string }
      if (!cancelled) setHealth(payload.status === "ok" ? "ok" : "error")
    }).catch(() => { if (!cancelled) setHealth("error") })
    return () => { cancelled = true }
  }, [])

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
    setExpanded((value) => value.includes(key) ? value.filter((entry) => entry !== key) : [...value, key])
  }
  async function handleLogout() {
    const token = getStoredToken()
    if (token) { try { await logoutRequest(token) } catch { /* Clear local session regardless. */ } }
    clearSession()
    navigate("/login")
  }

  const statusLabel = health === "checking" ? "اے پی آئی چیک ہو رہی ہے…" : health === "ok" ? "اے پی آئی درست ہے" : "اے پی آئی دستیاب نہیں"

  const sidebarContent = (mobile = false) => <>
    <div className="dm-brand">
      <img src={logoUrl} alt="ڈیو مسٹ" className="dm-brand-logo"/>
      <div className="dm-brand-copy"><strong>ڈیو مسٹ</strong><span>خالص پانی، صحت مند زندگی</span></div>
      {mobile && <button className="dm-close" onClick={() => setMobileOpen(false)} aria-label="مینو بند کریں"><Icon name="close"/></button>}
    </div>
    <div className="dm-profile">
      <div className="dm-avatar"><Icon name="person" size={25}/></div>
      <div className="dm-profile-copy"><strong>{user?.display_name || "ایڈمن"}</strong><span><i/> منتظم</span></div>
      <span className="dm-profile-arrow"><Icon name="chevron" size={17}/></span>
    </div>
    <nav className="dm-navigation" aria-label="مرکزی مینو">
      {menuItems.map((item) => <NavEntry key={item.key} item={item} activePath={path} expanded={expanded.includes(item.key)} onToggle={() => toggleGroup(item.key)} onNavigate={go} collapsed={collapsed && !mobile}/>)}
    </nav>
    <div className="dm-sidebar-bottom">
      <button type="button" className="dm-nav-item" onClick={() => go("/support")}><span className="dm-nav-icon"><Icon name="support"/></span>{!(collapsed && !mobile) && <span className="dm-nav-label">مدد اور معاونت</span>}</button>
      <button type="button" className="dm-nav-item dm-logout" onClick={handleLogout}><span className="dm-nav-icon"><Icon name="logout"/></span>{!(collapsed && !mobile) && <span className="dm-nav-label">لاگ آؤٹ</span>}</button>
    </div>
    <div className="dm-sidebar-watermark" aria-hidden="true"><span>〰</span><b>💧</b></div>
  </>

  return <div className={`dm-app ${collapsed ? "sidebar-collapsed" : ""}`} dir="rtl">
    <aside className="dm-sidebar">{sidebarContent()}</aside>
    {mobileOpen && <button className="dm-mobile-backdrop" aria-label="مینو بند کریں" onClick={() => setMobileOpen(false)}/>}
    <aside className={`dm-mobile-drawer ${mobileOpen ? "is-open" : ""}`}>{sidebarContent(true)}</aside>

    <div className="dm-main">
      <header className="dm-topbar">
        <button className="dm-menu-toggle" onClick={() => setMobileOpen(true)} aria-label="مینو کھولیں"><Icon name="menu"/></button>
        <button className="dm-collapse-toggle" onClick={() => setCollapsed((value) => !value)} aria-label="سائیڈبار سکیڑیں"><Icon name="menu"/></button>
        <label className="dm-search"><Icon name="search"/><input placeholder="تلاش کریں..." aria-label="تلاش کریں"/></label>
        <button className="dm-notification" aria-label="اطلاعات"><Icon name="bell"/><span>۲</span></button>
        <div className="dm-topbar-user">خوش آمدید، <strong>{user?.display_name || "ایڈمن"}</strong><Icon name="chevron" size={16}/></div>
      </header>

      <main className="dm-content">
        <section className="dm-hero">
          <div className="dm-hero-copy"><span>ڈیو مسٹ میں خوش آمدید</span><h2>صاف اور تازہ پانی<br/>آپ کے دروازے تک</h2><p>کسٹمرز، آرڈرز اور ڈیلیوریز کا آسان انتظام۔</p></div>
          <div className="dm-water-art" aria-hidden="true"><span>💧</span><span>〰</span></div>
        </section>

        <section className="dm-stat-grid" aria-label="کاروباری خلاصہ">
          {([
            { icon: "customers", value: "۱,۲۵۰", label: "کل کسٹمرز", trend: "↑ ۱۲٪", tone: "blue" },
            { icon: "deliveries", value: "۸۶۰", label: "ڈیلیوریز", trend: "↑ ۸٪", tone: "green" },
            { icon: "billing", value: "۲۴۵,۰۰۰", label: "کل فروخت (روپے)", trend: "↑ ۱۵٪", tone: "purple" },
            { icon: "reports", value: "۹۸٪", label: "کسٹمر اطمینان", trend: "", tone: "orange" },
          ] as const).map((stat) => <article className="dm-stat-card" key={stat.label}><span className={`dm-stat-icon ${stat.tone}`}><Icon name={stat.icon}/></span><strong>{stat.value}</strong><span>{stat.label}</span>{stat.trend && <em>{stat.trend}</em>}</article>)}
        </section>

        <section className="dm-panel dm-activity">
          <div className="dm-panel-heading"><h2><Icon name="clock"/> حالیہ سرگرمیاں</h2><button onClick={() => go("/reports")}>تمام دیکھیں ←</button></div>
          <div className="dm-activity-row"><span className="dm-activity-icon success"><Icon name="check" variant="stroke"/></span><strong>آرڈر #ORD-1001 گلشنِ اقبال میں پہنچا دیا گیا</strong><time>۲ گھنٹے پہلے</time></div>
          <div className="dm-activity-row"><span className="dm-activity-icon payment"><Icon name="billing"/></span><strong>ادائیگی موصول ہوئی: ۲,۵۰۰ روپے</strong><time>۳ گھنٹے پہلے</time></div>
          <div className="dm-activity-row"><span className="dm-activity-icon customer"><Icon name="person"/></span><strong>نیا کسٹمر رجسٹر ہوا: احمد خان</strong><time>۴ گھنٹے پہلے</time></div>
          <div className={`dm-health-line ${health}`}><span/> {statusLabel}</div>
        </section>
      </main>
    </div>
  </div>
}
