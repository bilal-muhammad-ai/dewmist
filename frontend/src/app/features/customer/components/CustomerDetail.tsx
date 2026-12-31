import { StatusBadge } from "../../../components/data/StatusBadge"
import { customerCopy } from "../copy"
import type { Customer } from "../types"

export function CustomerDetail({ customer }: { customer: Customer }) {
  return (
    <div className="dm-customer-detail">
      <p>
        <strong>{customerCopy.fullName}</strong>
        {customer.name}
      </p>
      <p>
        <strong>{customerCopy.phone}</strong>
        {customer.phone_number}
      </p>
      <p>
        <strong>{customerCopy.address}</strong>
        {customer.street_address}
      </p>
      <p>
        <strong>{customerCopy.ward}</strong>
        {customer.ward_name}
      </p>
      <p>
        <strong>{customerCopy.houseNumber}</strong>
        {customer.house_number || "—"}
      </p>
      <p>
        <strong>{customerCopy.registered}</strong>
        {new Date(customer.created_at).toLocaleDateString("ur-PK")}
      </p>
      <p>
        <strong>{customerCopy.status}</strong>
        <StatusBadge label={customer.status === "active" ? customerCopy.active : customerCopy.inactive} tone={customer.status} />
      </p>
    </div>
  )
}
