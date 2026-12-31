import "./data.css"

export type FilterChip = {
  key: string
  label: string
}

export type FilterChipsProps = {
  chips: FilterChip[]
  countLabel: string
  onRemove: (key: string) => void
}

export function FilterChips({ chips, countLabel, onRemove }: FilterChipsProps) {
  if (chips.length === 0) {
    return null
  }

  return (
    <div className="dm-filter-chips">
      <strong>
        {countLabel}: {chips.length}
      </strong>
      {chips.map((chip) => (
        <span className="dm-filter-chip" key={chip.key}>
          {chip.label}
          <button type="button" onClick={() => onRemove(chip.key)} aria-label={chip.label}>
            ×
          </button>
        </span>
      ))}
    </div>
  )
}
