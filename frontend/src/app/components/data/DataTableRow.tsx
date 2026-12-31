import type { ReactNode } from "react"

export type DataTableRowProps = {
  selected: boolean
  onToggle: () => void
  selectLabel: string
  cells: ReactNode[]
}

export function DataTableRow({ selected, onToggle, selectLabel, cells }: DataTableRowProps) {
  return (
    <tr>
      <td>
        <input className="dm-check" type="checkbox" checked={selected} onChange={onToggle} aria-label={selectLabel} />
      </td>
      {cells.map((cell, index) => (
        <td key={index}>{cell}</td>
      ))}
    </tr>
  )
}
