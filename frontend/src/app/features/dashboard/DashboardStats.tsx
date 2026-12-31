import { Icon } from "../../components/icons/Icon"

const stats = [
  { icon: "customers", value: "۱,۲۵۰", label: "کل کسٹمرز", trend: "↑ ۱۲٪", tone: "blue" },
  { icon: "deliveries", value: "۸۶۰", label: "ڈیلیوریز", trend: "↑ ۸٪", tone: "green" },
  { icon: "billing", value: "۲۴۵,۰۰۰", label: "کل فروخت (روپے)", trend: "↑ ۱۵٪", tone: "purple" },
  { icon: "reports", value: "۹۸٪", label: "کسٹمر اطمینان", trend: "", tone: "orange" },
] as const

export function DashboardStats() {
  return (
    <section className="dm-stat-grid" aria-label="کاروباری خلاصہ">
      {stats.map((stat) => (
        <article className="dm-stat-card" key={stat.label}>
          <span className={`dm-stat-icon ${stat.tone}`}>
            <Icon name={stat.icon} />
          </span>
          <strong>{stat.value}</strong>
          <span>{stat.label}</span>
          {stat.trend ? <em>{stat.trend}</em> : null}
        </article>
      ))}
    </section>
  )
}
