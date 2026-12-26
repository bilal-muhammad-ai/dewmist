import logoUrl from "../../../assets/images/dewmist-logo.webp"

type DewMistLogoProps = {
  className?: string
  alt?: string
}

export function DewMistLogo({ className, alt = "ڈیو مسٹ ڈرنکنگ واٹر" }: DewMistLogoProps) {
  return <img className={className} src={logoUrl} alt={alt} />
}
