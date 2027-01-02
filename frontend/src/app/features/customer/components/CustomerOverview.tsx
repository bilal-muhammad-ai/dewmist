import { MapPin, Phone, UserRound } from "lucide-react"
import { InfoCard } from "../../../components/cards/InfoCard"
import { StatusBadge } from "../../../components/data/StatusBadge"
import { customerCopy } from "../copy"
import type { Customer } from "../types"

export function CustomerOverview({ customer }: { customer: Customer }) {
  return (
    <div className="dm-profile-overview">
      <InfoCard
        title={customerCopy.personalInfo}
        icon={<UserRound size={18} />}
        items={[
          { label: customerCopy.fullName, value: customer.name },
          { label: customerCopy.customerId, value: String(customer.id) },
          {
            label: customerCopy.status,
            value: (
              <StatusBadge
                label={customer.status === "active" ? customerCopy.active : customerCopy.inactive}
                tone={customer.status}
              />
            ),
          },
          { label: customerCopy.registered, value: new Date(customer.created_at).toLocaleDateString("ur-PK") },
        ]}
      />
      <InfoCard
        title={customerCopy.contactInfo}
        icon={<Phone size={18} />}
        items={[{ label: customerCopy.phone, value: customer.phone_number }]}
      />
      <InfoCard
        title={customerCopy.addressInfo}
        icon={<MapPin size={18} />}
        items={[
          { label: customerCopy.address, value: customer.street_address },
          { label: customerCopy.ward, value: customer.ward_name },
          { label: customerCopy.houseNumber, value: customer.house_number || "—" },
        ]}
      />
    </div>
  )
}
