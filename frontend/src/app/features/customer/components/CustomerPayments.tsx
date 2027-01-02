import { Wallet } from "lucide-react"
import { PlaceholderPanel } from "../../../components/cards/PlaceholderPanel"
import { customerCopy } from "../copy"

export function CustomerPayments() {
  return (
    <PlaceholderPanel
      icon={<Wallet size={24} />}
      title={customerCopy.paymentsPlaceholderTitle}
      message={customerCopy.paymentsPlaceholder}
    />
  )
}
