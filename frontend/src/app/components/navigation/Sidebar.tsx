import { menuItems } from "../../config/menuItems"
import type { AuthUser } from "../../auth/session"
import { Icon } from "../icons/Icon"
import logoUrl from "../../../assets/images/dewmist-logo.webp"
import { NavEntry } from "./NavEntry"

export type SidebarProps = {
  user: AuthUser | null
  path: string
  expanded: string[]
  collapsed: boolean
  mobile?: boolean
  onToggleGroup: (key: string) => void
  onNavigate: (path: string) => void
  onCloseMobile?: () => void
  onLogout: () => void
}

export function Sidebar({
  user,
  path,
  expanded,
  collapsed,
  mobile = false,
  onToggleGroup,
  onNavigate,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const compact = collapsed && !mobile

  return (
    <>
      <div className="dm-brand">
        <img src={logoUrl} alt="ڈیو مسٹ" className="dm-brand-logo" />
        <div className="dm-brand-copy">
          <strong>ڈیو مسٹ</strong>
          <span>خالص پانی، صحت مند زندگی</span>
        </div>
        {mobile && (
          <button className="dm-close" onClick={onCloseMobile} aria-label="مینو بند کریں">
            <Icon name="close" />
          </button>
        )}
      </div>
      <div className="dm-profile">
        <div className="dm-avatar">
          <Icon name="person" size={25} />
        </div>
        <div className="dm-profile-copy">
          <strong>{user?.display_name || "ایڈمن"}</strong>
          <span>
            <i /> منتظم
          </span>
        </div>
        <span className="dm-profile-arrow">
          <Icon name="chevron" size={17} />
        </span>
      </div>
      <nav className="dm-navigation" aria-label="مرکزی مینو">
        {menuItems.map((item) => (
          <NavEntry
            key={item.key}
            item={item}
            activePath={path}
            expanded={expanded.includes(item.key)}
            onToggle={() => onToggleGroup(item.key)}
            onNavigate={onNavigate}
            collapsed={compact}
          />
        ))}
      </nav>
      <div className="dm-sidebar-bottom">
        <button type="button" className="dm-nav-item" onClick={() => onNavigate("/support")}>
          <span className="dm-nav-icon">
            <Icon name="support" />
          </span>
          {!compact && <span className="dm-nav-label">مدد اور معاونت</span>}
        </button>
        <button type="button" className="dm-nav-item dm-logout" onClick={onLogout}>
          <span className="dm-nav-icon">
            <Icon name="logout" />
          </span>
          {!compact && <span className="dm-nav-label">لاگ آؤٹ</span>}
        </button>
      </div>
      <div className="dm-sidebar-watermark" aria-hidden="true">
        <span>〰</span>
        <b>💧</b>
      </div>
    </>
  )
}
