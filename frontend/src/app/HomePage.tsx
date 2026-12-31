import { DashboardActivity } from "./features/dashboard/DashboardActivity"
import { DashboardHero } from "./features/dashboard/DashboardHero"
import { DashboardStats } from "./features/dashboard/DashboardStats"

export function HomePage() {
  return (
    <>
      <DashboardHero />
      <DashboardStats />
      <DashboardActivity />
    </>
  )
}
