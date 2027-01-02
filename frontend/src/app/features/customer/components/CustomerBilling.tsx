import { Receipt } from "lucide-react"
import { PlaceholderPanel } from "../../../components/cards/PlaceholderPanel"
import { customerCopy } from "../copy"

export function CustomerBilling() {
  return (
    <PlaceholderPanel
      icon={<Receipt size={24} />}
      title={customerCopy.billingPlaceholderTitle}
      message={customerCopy.billingPlaceholder}
    />
  )
}
