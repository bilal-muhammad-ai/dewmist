import { ListViewItem } from "../../../components/data/ListViewItem"
import { RowActionsMenu } from "../../../components/data/RowActionsMenu"
import { StatusBadge } from "../../../components/data/StatusBadge"
import { customerCopy } from "../copy"
import type { Customer } from "../types"

export type CustomerListItemProps = {
  customer: Customer
  selected: boolean
  onToggle: () => void
  onView: () => void
  onEdit: () => void
  onDelete: () => void
}

export function CustomerListItem({ customer, selected, onToggle, onView, onEdit, onDelete }: CustomerListItemProps) {
  return (
    <ListViewItem
      title={customer.name}
      subtitle={customer.phone_number}
      meta={customer.street_address}
      selected={selected}
      selectLabel={customer.name}
      onToggle={onToggle}
      badge={<StatusBadge label={customer.status === "active" ? customerCopy.active : customerCopy.inactive} tone={customer.status} />}
      actions={
        <RowActionsMenu
          label={customerCopy.actions}
          actions={[
            { key: "view", label: customerCopy.view, onSelect: onView },
            { key: "edit", label: customerCopy.edit, onSelect: onEdit },
            { key: "delete", label: customerCopy.delete, danger: true, onSelect: onDelete },
          ]}
        />
      }
    />
  )
}
