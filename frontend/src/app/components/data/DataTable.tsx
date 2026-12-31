import type { ReactNode } from "react"
import { DataTableRow } from "./DataTableRow"
import "./data.css"

export type DataTableColumn<T> = {
  key: string
  header: string
  render: (row: T) => ReactNode
}

export type DataTableProps<T extends { id: number }> = {
  columns: DataTableColumn<T>[]
  rows: T[]
  selectedIds: number[]
  selectAllLabel: string
  selectRowLabel: (row: T) => string
  onToggle: (id: number) => void
  onToggleAll: () => void
}

export function DataTable<T extends { id: number }>({
  columns,
  rows,
  selectedIds,
  selectAllLabel,
  selectRowLabel,
  onToggle,
  onToggleAll,
}: DataTableProps<T>) {
  const allSelected = rows.length > 0 && rows.every((row) => selectedIds.includes(row.id))

  return (
    <div className="dm-table-wrap">
      <table className="dm-table">
        <thead>
          <tr>
            <th>
              <input className="dm-check" type="checkbox" checked={allSelected} onChange={onToggleAll} aria-label={selectAllLabel} />
            </th>
            {columns.map((column) => (
              <th key={column.key}>{column.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <DataTableRow
              key={row.id}
              selected={selectedIds.includes(row.id)}
              onToggle={() => onToggle(row.id)}
              selectLabel={selectRowLabel(row)}
              cells={columns.map((column) => column.render(row))}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
