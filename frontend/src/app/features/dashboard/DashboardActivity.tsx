import { useEffect, useState } from "react"
import { Icon } from "../../components/icons/Icon"
import { navigate } from "../../navigation"

type HealthState = "checking" | "ok" | "error"

export function DashboardActivity() {
  const [health, setHealth] = useState<HealthState>("checking")

  useEffect(() => {
    let cancelled = false
    fetch("/health")
      .then(async (response) => {
        if (!response.ok) throw new Error(`Health check failed with ${response.status}`)
        const payload = (await response.json()) as { status?: string }
        if (!cancelled) setHealth(payload.status === "ok" ? "ok" : "error")
      })
      .catch(() => {
        if (!cancelled) setHealth("error")
      })
    return () => {
      cancelled = true
    }
  }, [])

  const statusLabel =
    health === "checking" ? "اے پی آئی چیک ہو رہی ہے…" : health === "ok" ? "اے پی آئی درست ہے" : "اے پی آئی دستیاب نہیں"

  return (
    <section className="dm-panel dm-activity">
      <div className="dm-panel-heading">
        <h2>
          <Icon name="clock" /> حالیہ سرگرمیاں
        </h2>
        <button type="button" onClick={() => navigate("/reports")}>
          تمام دیکھیں ←
        </button>
      </div>
      <div className="dm-activity-row">
        <span className="dm-activity-icon success">
          <Icon name="check" variant="stroke" />
        </span>
        <strong>آرڈر #ORD-1001 گلشنِ اقبال میں پہنچا دیا گیا</strong>
        <time>۲ گھنٹے پہلے</time>
      </div>
      <div className="dm-activity-row">
        <span className="dm-activity-icon payment">
          <Icon name="billing" />
        </span>
        <strong>ادائیگی موصول ہوئی: ۲,۵۰۰ روپے</strong>
        <time>۳ گھنٹے پہلے</time>
      </div>
      <div className="dm-activity-row">
        <span className="dm-activity-icon customer">
          <Icon name="person" />
        </span>
        <strong>نیا کسٹمر رجسٹر ہوا: احمد خان</strong>
        <time>۴ گھنٹے پہلے</time>
      </div>
      <div className={`dm-health-line ${health}`}>
        <span /> {statusLabel}
      </div>
    </section>
  )
}
