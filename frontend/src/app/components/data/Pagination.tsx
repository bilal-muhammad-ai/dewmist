import { Button } from "../buttons/Button"
import "./data.css"

export type PaginationProps = {
  total: number
  page: number
  pageSize: number
  pageSizes: readonly number[]
  totalLabel: string
  previousLabel: string
  nextLabel: string
  pageLabel: string
  pageSizeLabel: string
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export function Pagination({
  total,
  page,
  pageSize,
  pageSizes,
  totalLabel,
  previousLabel,
  nextLabel,
  pageLabel,
  pageSizeLabel,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="dm-pagination">
      <span>
        {totalLabel}: {total}
      </span>
      <div className="dm-pagination__controls">
        <label>
          {pageSizeLabel}{" "}
          <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <Button variant="outline" size="small" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          {previousLabel}
        </Button>
        <span>
          {pageLabel} {page} / {pageCount}
        </span>
        <Button variant="outline" size="small" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          {nextLabel}
        </Button>
      </div>
    </div>
  )
}
