import { useEffect, useState } from "react"
import { Button } from "./components/buttons/Button"
import { logoutRequest } from "./auth/authApi"
import { clearSession, getStoredToken, getStoredUser } from "./auth/session"
import { navigate } from "./navigation"

type HealthState = "checking" | "ok" | "error"

export function HomePage() {
  const [health, setHealth] = useState<HealthState>("checking")
  const user = getStoredUser()

  useEffect(() => {
    let cancelled = false

    fetch("/health")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Health check failed with ${response.status}`)
        }
        const payload = (await response.json()) as { status?: string }
        if (!cancelled) {
          setHealth(payload.status === "ok" ? "ok" : "error")
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHealth("error")
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleLogout() {
    const token = getStoredToken()
    if (token) {
      try {
        await logoutRequest(token)
      } catch {
        // Session is cleared locally even if the logout request fails.
      }
    }
    clearSession()
    navigate("/login")
  }

  const statusLabel =
    health === "checking" ? "API چیک ہو رہی ہے…" : health === "ok" ? "API درست ہے" : "API دستیاب نہیں"

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6" dir="rtl">
      <p className="text-sm font-medium text-brand-deep">ڈیو مسٹ</p>
      <h1 className="mt-3 text-4xl font-semibold text-brand-deep">آپریشنز ڈیش بورڈ</h1>
      <p className="mt-4 text-base text-slate-600">
        خوش آمدید{user ? `، ${user.display_name}` : ""}۔ یہ صفحہ <code>/health</code> کو چیک کرتی ہے۔
      </p>
      <p
        className={`mt-8 inline-flex w-fit rounded-full px-3 py-1 text-sm font-medium ${
          health === "ok"
            ? "bg-emerald-100 text-emerald-800"
            : health === "error"
              ? "bg-red-100 text-red-800"
              : "bg-slate-100 text-slate-700"
        }`}
      >
        {statusLabel}
      </p>
      <div className="mt-8">
        <Button variant="outline" onClick={handleLogout}>
          لاگ آؤٹ
        </Button>
      </div>
    </main>
  )
}
