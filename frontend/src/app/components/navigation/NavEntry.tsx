import { pathMatches } from "../../navigation"
import type { MenuItem } from "../../config/menuItems"
import { Icon } from "../icons/Icon"

export type NavEntryProps = {
  item: MenuItem
  activePath: string
  expanded: boolean
  onToggle: () => void
  onNavigate: (path: string) => void
  collapsed?: boolean
}

function childIsActive(child: MenuItem, siblings: MenuItem[], activePath: string) {
  if (!child.path || !pathMatches(child.path, activePath)) {
    return false
  }
  const matches = siblings.filter((entry) => pathMatches(entry.path, activePath))
  const best = matches.reduce((current, entry) =>
    (entry.path?.length ?? 0) >= (current.path?.length ?? 0) ? entry : current,
  )
  return best.key === child.key
}

export function NavEntry({
  item,
  activePath,
  expanded,
  onToggle,
  onNavigate,
  collapsed = false,
}: NavEntryProps) {
  const hasChildren = Boolean(item.children?.length)
  const active =
    pathMatches(item.path, activePath) ||
    Boolean(item.children?.some((child) => pathMatches(child.path, activePath) || childIsActive(child, item.children ?? [], activePath)))

  return (
    <div className="dm-nav-group">
      <button
        type="button"
        className={`dm-nav-item ${active ? "is-active" : ""}`}
        onClick={() => (hasChildren ? onToggle() : item.path && onNavigate(item.path))}
        title={collapsed ? item.label : undefined}
        aria-expanded={hasChildren ? expanded : undefined}
      >
        <span className="dm-nav-icon">
          <Icon name={item.icon} />
        </span>
        {!collapsed && <span className="dm-nav-label">{item.label}</span>}
        {!collapsed && hasChildren && (
          <span className={`dm-nav-chevron ${expanded ? "is-open" : ""}`}>
            <Icon name="chevron" size={17} />
          </span>
        )}
      </button>
      {!collapsed && hasChildren && expanded && (
        <div className="dm-submenu">
          {item.children!.map((child) => (
            <button
              type="button"
              key={child.key}
              className={`dm-submenu-item ${childIsActive(child, item.children ?? [], activePath) ? "is-active" : ""}`}
              onClick={() => child.path && onNavigate(child.path)}
            >
              <span className="dm-submenu-dot" />
              {child.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
