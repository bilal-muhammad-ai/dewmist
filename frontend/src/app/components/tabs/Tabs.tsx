import { useId, useRef, type KeyboardEvent, type ReactNode } from "react"
import "./tabs.css"

export type TabItem = {
  key: string
  label: string
  icon?: ReactNode
}

export type TabsProps = {
  id?: string
  items: TabItem[]
  activeKey: string
  ariaLabel: string
  onChange: (key: string) => void
}

export function Tabs({ id, items, activeKey, ariaLabel, onChange }: TabsProps) {
  const generatedId = useId()
  const tablistId = id ?? generatedId
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  function focusTab(key: string) {
    onChange(key)
    tabRefs.current[key]?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = items.findIndex((item) => item.key === activeKey)
    if (index < 0) {
      return
    }

    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const last = items.length - 1
    let next = index

    if (event.key === "ArrowRight") {
      next = rtl ? index - 1 : index + 1
    } else if (event.key === "ArrowLeft") {
      next = rtl ? index + 1 : index - 1
    } else if (event.key === "Home") {
      next = 0
    } else if (event.key === "End") {
      next = last
    } else {
      return
    }

    event.preventDefault()
    const wrapped = (next + items.length) % items.length
    focusTab(items[wrapped].key)
  }

  return (
    <div className="dm-tabs" role="tablist" aria-label={ariaLabel} onKeyDown={handleKeyDown}>
      {items.map((item) => {
        const selected = item.key === activeKey
        return (
          <button
            key={item.key}
            ref={(node) => {
              tabRefs.current[item.key] = node
            }}
            type="button"
            role="tab"
            id={`${tablistId}-${item.key}`}
            className={`dm-tabs__tab${selected ? " is-active" : ""}`}
            aria-selected={selected}
            aria-controls={`${tablistId}-${item.key}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
