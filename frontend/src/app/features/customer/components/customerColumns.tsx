import { RowActionsMenu } from "../../../components/data/RowActionsMenu"
import { StatusBadge } from "../../../components/data/StatusBadge"
import type { DataTableColumn } from "../../../components/data/DataTable"
import { customerCopy } from "../copy"
import type { Customer } from "../types"

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("ur-PK")
}

export function customerColumns(handlers: {
  onView: (customer: Customer) => void
  onEdit: (customer: Customer) => void
  onDelete: (customer: Customer) => void
}): DataTableColumn<Customer>[] {
  return [
    {
      key: "customer",
      header: customerCopy.customer,
      render: (customer) => <span className="dm-table__name">{customer.name}</span>,
    },
    { key: "phone", header: customerCopy.phone, render: (customer) => customer.phone_number },
    {
      key: "address",
      header: customerCopy.address,
      render: (customer) => (
        <span className="dm-table__muted" title={customer.street_address}>
          {customer.street_address}
        </span>
      ),
    },
    { key: "house", header: customerCopy.houseNumber, render: (customer) => customer.house_number || "—" },
    { key: "registered", header: customerCopy.registered, render: (customer) => formatDate(customer.created_at) },
    {
      key: "status",
      header: customerCopy.status,
      render: (customer) => (
        <StatusBadge label={customer.status === "active" ? customerCopy.active : customerCopy.inactive} tone={customer.status} />
      ),
    },
    {
      key: "actions",
      header: customerCopy.actions,
      render: (customer) => (
        <RowActionsMenu
          label={customerCopy.actions}
          actions={[
            { key: "view", label: customerCopy.view, onSelect: () => handlers.onView(customer) },
            { key: "edit", label: customerCopy.edit, onSelect: () => handlers.onEdit(customer) },
            { key: "delete", label: customerCopy.delete, danger: true, onSelect: () => handlers.onDelete(customer) },
          ]}
        />
      ),
    },
  ]
}
