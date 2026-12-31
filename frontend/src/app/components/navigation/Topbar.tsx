import type { AuthUser } from "../../auth/session"
import { Icon } from "../icons/Icon"

export type TopbarProps = {
  user: AuthUser | null
  onOpenMobile: () => void
  onToggleCollapsed: () => void
}

export function Topbar({ user, onOpenMobile, onToggleCollapsed }: TopbarProps) {
  return (
    <header className="dm-topbar">
      <button className="dm-menu-toggle" onClick={onOpenMobile} aria-label="مینو کھولیں">
        <Icon name="menu" />
      </button>
      <button className="dm-collapse-toggle" onClick={onToggleCollapsed} aria-label="سائیڈبار سکیڑیں">
        <Icon name="menu" />
      </button>
      <label className="dm-search">
        <Icon name="search" />
        <input placeholder="تلاش کریں..." aria-label="تلاش کریں" />
      </label>
      <button className="dm-notification" aria-label="اطلاعات">
        <Icon name="bell" />
        <span>۲</span>
      </button>
      <div className="dm-topbar-user">
        خوش آمدید، <strong>{user?.display_name || "ایڈمن"}</strong>
        <Icon name="chevron" size={16} />
      </div>
    </header>
  )
}
