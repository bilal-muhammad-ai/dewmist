import "./avatar.css"

export type AvatarProps = {
  name: string
  size?: "md" | "lg"
}

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return "؟"
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2)
  }
  return `${parts[0][0]}${parts[1][0]}`
}

export function Avatar({ name, size = "lg" }: AvatarProps) {
  return (
    <span className={`dm-avatar-initials dm-avatar-initials--${size}`} aria-hidden="true">
      {initialsFromName(name)}
    </span>
  )
}
