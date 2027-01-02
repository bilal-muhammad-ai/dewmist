import { CalendarDays, Droplets, FileText, Wallet } from "lucide-react"
import { MetricCard } from "../../../components/cards/MetricCard"
import { MetricCardGrid } from "../../../components/cards/MetricCardGrid"
import { customerCopy } from "../copy"
import type { Customer } from "../types"

export function CustomerMetricCards({ customer }: { customer: Customer }) {
  return (
    <MetricCardGrid>
      <MetricCard icon={<Droplets size={20} />} label={customerCopy.totalSupply} value={customerCopy.metricUnavailable} tone="blue" />
      <MetricCard icon={<Wallet size={20} />} label={customerCopy.outstandingBalance} value={customerCopy.metricUnavailable} tone="amber" />
      <MetricCard
        icon={<CalendarDays size={20} />}
        label={customerCopy.customerSince}
        value={new Date(customer.created_at).toLocaleDateString("ur-PK")}
        tone="green"
      />
      <MetricCard icon={<FileText size={20} />} label={customerCopy.agreement} value={customerCopy.metricUnavailable} tone="violet" />
    </MetricCardGrid>
  )
}
