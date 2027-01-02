import { Activity } from "lucide-react"
import { PlaceholderPanel } from "../../../components/cards/PlaceholderPanel"
import { customerCopy } from "../copy"

export function CustomerActivity() {
  return (
    <PlaceholderPanel
      icon={<Activity size={24} />}
      title={customerCopy.activityPlaceholderTitle}
      message={customerCopy.activityPlaceholder}
    />
  )
}
