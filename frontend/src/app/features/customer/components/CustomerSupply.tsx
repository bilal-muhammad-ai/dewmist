import { Droplets } from "lucide-react"
import { PlaceholderPanel } from "../../../components/cards/PlaceholderPanel"
import { customerCopy } from "../copy"

export function CustomerSupply() {
  return (
    <PlaceholderPanel
      icon={<Droplets size={24} />}
      title={customerCopy.supplyPlaceholderTitle}
      message={customerCopy.supplyPlaceholder}
    />
  )
}
