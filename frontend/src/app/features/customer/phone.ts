export function digitsOnly(phone: string) {
  return phone.replace(/\D/g, "")
}

export function toWhatsAppNumber(phone: string) {
  const digits = digitsOnly(phone)
  if (!digits) {
    return ""
  }
  if (digits.startsWith("92")) {
    return digits
  }
  if (digits.startsWith("0")) {
    return `92${digits.slice(1)}`
  }
  return digits
}

export function toTelHref(phone: string) {
  const digits = digitsOnly(phone)
  return digits ? `tel:${digits}` : undefined
}

export function toWhatsAppHref(phone: string) {
  const number = toWhatsAppNumber(phone)
  return number ? `https://wa.me/${number}` : undefined
}
