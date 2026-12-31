import "./data.css"

export type SavedView = {
  key: string
  label: string
}

export type SavedViewsProps = {
  views: SavedView[]
  activeKey: string
  onChange: (key: string) => void
}

export function SavedViews({ views, activeKey, onChange }: SavedViewsProps) {
  return (
    <div className="dm-saved-views">
      {views.map((view) => (
        <button
          type="button"
          key={view.key}
          className={view.key === activeKey ? "is-active" : ""}
          onClick={() => onChange(view.key)}
        >
          {view.label}
        </button>
      ))}
    </div>
  )
}
