import type { SVGProps } from "react"
import { strokeIcons, type StrokeIconName } from "./strokeIcons"

export type FilledIconName =
  | "user"
  | "lock"
  | "eye"
  | "eyeOff"
  | "arrow"
  | "drop"
  | "check"
  | "alert"

export type IconName = FilledIconName | StrokeIconName

export type IconVariant = "filled" | "stroke"

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName
  size?: number
  title?: string
  variant?: IconVariant
}

const filledPaths: Record<FilledIconName, string> = {
  user: "M12 12a4.25 4.25 0 1 0-4.25-4.25A4.25 4.25 0 0 0 12 12Zm0 2.25c-3.6 0-6.75 1.8-6.75 4.05V20h13.5v-1.7c0-2.25-3.15-4.05-6.75-4.05Z",
  lock: "M17.25 10.5h-.75V8.25a4.5 4.5 0 1 0-9 0V10.5H6.75A1.75 1.75 0 0 0 5 12.25v6A1.75 1.75 0 0 0 6.75 20h10.5A1.75 1.75 0 0 0 19 18.25v-6a1.75 1.75 0 0 0-1.75-1.75ZM9 8.25a3 3 0 1 1 6 0V10.5H9Z",
  eye: "M12 5.25C7.2 5.25 3.2 8.2 1.75 12 3.2 15.8 7.2 18.75 12 18.75S20.8 15.8 22.25 12C20.8 8.2 16.8 5.25 12 5.25Zm0 11A3.75 3.75 0 1 1 15.75 12 3.75 3.75 0 0 1 12 16.25Zm0-6A2.25 2.25 0 1 0 14.25 12 2.25 2.25 0 0 0 12 10.25Z",
  eyeOff:
    "M3.28 2.22 2.22 3.28l3.1 3.1C3.7 7.7 2.4 9.7 1.75 12 3.2 15.8 7.2 18.75 12 18.75c1.7 0 3.3-.4 4.72-1.1l3 3 1.06-1.06ZM12 16.25A4.25 4.25 0 0 1 7.9 11.1l1.62 1.62A2.24 2.24 0 0 0 12 14.25c.3 0 .58-.06.84-.16l1.5 1.5A4.2 4.2 0 0 1 12 16.25Zm9.03-1.7-2.2-2.2A8.7 8.7 0 0 0 20.7 12 8.9 8.9 0 0 0 12 7.75a8.6 8.6 0 0 0-2.55.38L7.7 6.38A10.4 10.4 0 0 1 12 5.25c4.8 0 8.8 2.95 10.25 6.75a11.3 11.3 0 0 1-1.22 2.55Z",
  arrow: "M4 11.1h11.17l-3.3-3.29 1.27-1.27L19.6 12l-6.46 5.46-1.27-1.27 3.3-3.29H4Z",
  drop: "M12 2.4S5.75 9.1 5.75 13.4A6.25 6.25 0 0 0 12 19.65a6.25 6.25 0 0 0 6.25-6.25C18.25 9.1 12 2.4 12 2.4Z",
  check: "M9.2 16.2 5.5 12.5l-1.4 1.4 5.1 5.1 10.2-10.2-1.4-1.4Z",
  alert: "M12 3.5 2.8 19.5h18.4Zm0 5.2 5.3 9.1H6.7Zm-.9 2.3h1.8v3.8h-1.8Zm0 4.8h1.8V17h-1.8Z",
}

function isFilledIconName(name: IconName): name is FilledIconName {
  return name in filledPaths
}

function isStrokeIconName(name: IconName): name is StrokeIconName {
  return name in strokeIcons
}

function resolveVariant(name: IconName, variant?: IconVariant): IconVariant {
  if (variant === "stroke" && isStrokeIconName(name)) {
    return "stroke"
  }
  if (variant === "filled" && isFilledIconName(name)) {
    return "filled"
  }
  if (isFilledIconName(name)) {
    return "filled"
  }
  return "stroke"
}

export function Icon({ name, size, title, variant, ...props }: IconProps) {
  const resolvedVariant = resolveVariant(name, variant)
  const resolvedSize = size ?? (resolvedVariant === "stroke" ? 21 : 20)
  const accessibility = {
    "aria-hidden": title ? undefined : true,
    role: title ? "img" : "presentation",
  } as const

  if (resolvedVariant === "stroke" && isStrokeIconName(name)) {
    return (
      <svg
        width={resolvedSize}
        height={resolvedSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...accessibility}
        {...props}
      >
        {title ? <title>{title}</title> : null}
        {strokeIcons[name]}
      </svg>
    )
  }

  if (!isFilledIconName(name)) {
    return null
  }

  return (
    <svg
      width={resolvedSize}
      height={resolvedSize}
      viewBox="0 0 24 24"
      fill="currentColor"
      {...accessibility}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path d={filledPaths[name]} />
    </svg>
  )
}
