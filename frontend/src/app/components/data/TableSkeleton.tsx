import "./data.css"

export function TableSkeleton() {
  return (
    <div className="dm-skeleton" aria-hidden="true">
      <div className="dm-skeleton__row" />
      <div className="dm-skeleton__row" />
      <div className="dm-skeleton__row" />
      <div className="dm-skeleton__row" />
    </div>
  )
}
