import { useEffect, useState } from "react"
import { Icon } from "../icons/Icon"
import "./data.css"

export type SearchFieldProps = {
  value: string
  placeholder: string
  delay?: number
  onChange: (value: string) => void
}

export function SearchField({ value, placeholder, delay = 350, onChange }: SearchFieldProps) {
  const [draft, setDraft] = useState(value)

  useEffect(() => {
    setDraft(value)
  }, [value])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (draft !== value) {
        onChange(draft)
      }
    }, delay)
    return () => window.clearTimeout(timer)
  }, [draft, delay, onChange, value])

  return (
    <label className="dm-search-field">
      <Icon name="search" />
      <input dir="auto" value={draft} placeholder={placeholder} aria-label={placeholder} onChange={(event) => setDraft(event.target.value)} />
    </label>
  )
}
