import { useState } from "react"
import "./data.css"

export type ColumnOption = {
  key: string
  label: string
}

export type ColumnSelectorProps = {
  label: string
  columns: ColumnOption[]
  visible: string[]
  onChange: (visible: string[]) => void
}

export function ColumnSelector({ label, columns, visible, onChange }: ColumnSelectorProps) {
  const [open, setOpen] = useState(false)

  function toggle(key: string) {
    onChange(visible.includes(key) ? visible.filter((entry) => entry !== key) : [...visible, key])
  }

  return (
    <div className="dm-column-selector">
      <button type="button" className="dm-button dm-button--outline dm-button--sm" onClick={() => setOpen((value) => !value)}>
        {label}
      </button>
      {open && (
        <div className="dm-column-selector__menu">
          {columns.map((column) => (
            <label key={column.key}>
              <input type="checkbox" checked={visible.includes(column.key)} onChange={() => toggle(column.key)} />
              {column.label}
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
