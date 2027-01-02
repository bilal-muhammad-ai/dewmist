import { MessageCircle, Pencil, Phone } from "lucide-react"
import { Avatar } from "../../../components/avatar/Avatar"
import { Button } from "../../../components/buttons/Button"
import { StatusBadge } from "../../../components/data/StatusBadge"
import { customerCopy } from "../copy"
import { toTelHref, toWhatsAppHref } from "../phone"
import type { Customer } from "../types"

export type CustomerProfileHeaderProps = {
  customer: Customer
  onEdit: () => void
}

export function CustomerProfileHeader({ customer, onEdit }: CustomerProfileHeaderProps) {
  const telHref = toTelHref(customer.phone_number)
  const whatsappHref = toWhatsAppHref(customer.phone_number)
  const address = [customer.street_address, customer.ward_name, customer.house_number].filter(Boolean).join("، ")

  return (
    <section className="dm-profile-header">
      <div className="dm-profile-header__identity">
        <Avatar name={customer.name} />
        <div className="dm-profile-header__copy">
          <div className="dm-profile-header__title">
            <h1>{customer.name}</h1>
            <StatusBadge
              label={customer.status === "active" ? customerCopy.active : customerCopy.inactive}
              tone={customer.status}
            />
          </div>
          <p className="dm-profile-header__meta">
            <span>
              {customerCopy.customerId}: {customer.id}
            </span>
            <span>{customer.phone_number}</span>
          </p>
          <p className="dm-profile-header__address">{address}</p>
        </div>
      </div>
      <div className="dm-profile-header__actions">
        <Button variant="outline" icon={<Pencil size={16} />} onClick={onEdit}>
          {customerCopy.edit}
        </Button>
        {whatsappHref ? (
          <a className="dm-profile-header__link" href={whatsappHref} target="_blank" rel="noreferrer">
            <MessageCircle size={16} />
            {customerCopy.whatsapp}
          </a>
        ) : null}
        {telHref ? (
          <a className="dm-profile-header__link dm-profile-header__link--primary" href={telHref}>
            <Phone size={16} />
            {customerCopy.call}
          </a>
        ) : null}
      </div>
    </section>
  )
}
