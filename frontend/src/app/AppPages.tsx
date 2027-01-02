import { PlaceholderPage } from "./components/layout/PlaceholderPage"
import { CustomerListPage } from "./features/customer/CustomerListPage"
import { CustomerProfilePage } from "./features/customer/CustomerProfilePage"
import { HomePage } from "./HomePage"

export function AppPages({ path }: { path: string }) {
  if (path === "/" || path === "") {
    return <HomePage />
  }
  if (path === "/customers/agreements" || path.startsWith("/customers/agreements/")) {
    return <PlaceholderPage title="کسٹمر معاہدے" />
  }
  if (path === "/customers" || path === "/customers/new") {
    return <CustomerListPage path={path} />
  }
  if (/^\/customers\/\d+(?:\/edit)?$/.test(path)) {
    return <CustomerProfilePage path={path} />
  }
  if (path.startsWith("/customers/")) {
    return <PlaceholderPage title="یہ صفحہ" />
  }
  return <PlaceholderPage title="یہ صفحہ" />
}
