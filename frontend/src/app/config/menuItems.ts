import type { StrokeIconName } from "../components/icons/strokeIcons"

export type MenuItem = {
  key: string
  label: string
  icon: StrokeIconName
  path?: string
  children?: MenuItem[]
}

export const menuItems: MenuItem[] = [
  { key: "dashboard", label: "ڈیش بورڈ", icon: "dashboard", path: "/" },
  { key: "customers", label: "کسٹمرز", icon: "customers", children: [
    { key: "all-customers", label: "تمام کسٹمرز", icon: "customers", path: "/customers" },
    { key: "add-customer", label: "نیا کسٹمر شامل کریں", icon: "customers", path: "/customers/new" },
    { key: "agreements", label: "کسٹمر معاہدے", icon: "customers", path: "/customers/agreements" },
  ]},
  { key: "deliveries", label: "ڈیلیوریز", icon: "deliveries", children: [
    { key: "delivery-schedule", label: "ڈیلیوری شیڈول", icon: "deliveries", path: "/deliveries/schedule" },
    { key: "delivery-assignments", label: "ڈیلیوری کی ذمہ داریاں", icon: "deliveries", path: "/deliveries/assignments" },
  ]},
  { key: "billing", label: "بلنگ اور ادائیگیاں", icon: "billing", children: [
    { key: "invoices", label: "انوائسز", icon: "billing", path: "/billing/invoices" },
    { key: "payments", label: "ادائیگیاں", icon: "billing", path: "/billing/payments" },
    { key: "outstanding", label: "بقایا جات", icon: "billing", path: "/billing/outstanding" },
  ]},
  { key: "inventory", label: "انوینٹری", icon: "inventory", children: [
    { key: "stock-overview", label: "اسٹاک کی صورتحال", icon: "inventory", path: "/inventory" },
    { key: "stock-movements", label: "اسٹاک کی نقل و حرکت", icon: "inventory", path: "/inventory/movements" },
  ]},
  { key: "reports", label: "رپورٹس", icon: "reports", children: [
    { key: "sales-reports", label: "فروخت کی رپورٹس", icon: "reports", path: "/reports/sales" },
    { key: "customer-reports", label: "کسٹمر رپورٹس", icon: "reports", path: "/reports/customers" },
  ]},
  { key: "settings", label: "ترتیبات", icon: "settings", children: [
    { key: "general-settings", label: "عمومی ترتیبات", icon: "settings", path: "/settings" },
    { key: "users-roles", label: "صارفین اور اختیارات", icon: "settings", path: "/settings/users" },
  ]},
]
