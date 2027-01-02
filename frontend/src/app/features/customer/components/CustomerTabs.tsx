import { Activity, CreditCard, Droplets, LayoutDashboard, Receipt } from "lucide-react"
import { Tabs } from "../../../components/tabs/Tabs"
import { customerCopy } from "../copy"
import type { Customer } from "../types"
import { CustomerActivity } from "./CustomerActivity"
import { CustomerBilling } from "./CustomerBilling"
import { CustomerOverview } from "./CustomerOverview"
import { CustomerPayments } from "./CustomerPayments"
import { CustomerSupply } from "./CustomerSupply"

export const CUSTOMER_PROFILE_TABS_ID = "customer-profile-tabs"

export type CustomerProfileTab = "overview" | "supply" | "billing" | "payments" | "activity"

export type CustomerTabsProps = {
  customer: Customer
  activeKey: CustomerProfileTab
  onChange: (key: CustomerProfileTab) => void
}

const tabItems = [
  { key: "overview", label: customerCopy.tabOverview, icon: <LayoutDashboard size={16} /> },
  { key: "supply", label: customerCopy.tabSupply, icon: <Droplets size={16} /> },
  { key: "billing", label: customerCopy.tabBilling, icon: <Receipt size={16} /> },
  { key: "payments", label: customerCopy.tabPayments, icon: <CreditCard size={16} /> },
  { key: "activity", label: customerCopy.tabActivity, icon: <Activity size={16} /> },
] as const

export function CustomerTabs({ customer, activeKey, onChange }: CustomerTabsProps) {
  return (
    <div className="dm-profile-tabs">
      <Tabs
        id={CUSTOMER_PROFILE_TABS_ID}
        items={[...tabItems]}
        activeKey={activeKey}
        ariaLabel={customerCopy.profileTabs}
        onChange={(key) => onChange(key as CustomerProfileTab)}
      />
      <div
        className="dm-profile-tabs__panel"
        role="tabpanel"
        id={`${CUSTOMER_PROFILE_TABS_ID}-${activeKey}-panel`}
        aria-labelledby={`${CUSTOMER_PROFILE_TABS_ID}-${activeKey}`}
      >
        {activeKey === "overview" ? <CustomerOverview customer={customer} /> : null}
        {activeKey === "supply" ? <CustomerSupply /> : null}
        {activeKey === "billing" ? <CustomerBilling /> : null}
        {activeKey === "payments" ? <CustomerPayments /> : null}
        {activeKey === "activity" ? <CustomerActivity /> : null}
      </div>
    </div>
  )
}
