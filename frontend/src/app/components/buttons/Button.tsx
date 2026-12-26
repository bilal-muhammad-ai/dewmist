import type { ButtonHTMLAttributes, ReactNode } from "react"
import "./button.css"

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger"
export type ButtonSize = "small" | "medium" | "large"
export type IconPosition = "start" | "end"

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
  icon?: ReactNode
  iconPosition?: IconPosition
}

const sizeClass: Record<ButtonSize, string> = {
  small: "dm-button--sm",
  medium: "dm-button--md",
  large: "dm-button--lg",
}

export function Button({
  variant = "primary",
  size = "medium",
  loading = false,
  fullWidth = false,
  icon,
  iconPosition = "start",
  disabled,
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading
  const classes = [
    "dm-button",
    `dm-button--${variant}`,
    sizeClass[size],
    fullWidth ? "dm-button--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <button type={type} className={classes} disabled={isDisabled} aria-busy={loading} {...props}>
      {loading ? <span className="dm-button__spinner" aria-hidden="true" /> : null}
      {!loading && icon && iconPosition === "start" ? icon : null}
      <span>{children}</span>
      {!loading && icon && iconPosition === "end" ? icon : null}
    </button>
  )
}
