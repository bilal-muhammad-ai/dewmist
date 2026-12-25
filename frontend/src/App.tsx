import { useEffect, useState } from "react"

type HealthState = "checking" | "ok" | "error"

export function App() {
  const [health, setHealth] = useState<HealthState>("checking")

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

  const statusLabel =
    health === "checking" ? "Checking API…" : health === "ok" ? "API healthy" : "API unavailable"

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-mist-700">DewMist</p>
      <h1 className="mt-3 text-4xl font-semibold text-mist-900">Frontend and backend are ready</h1>
      <p className="mt-4 text-base text-mist-700">
        This starter page calls <code className="rounded bg-mist-100 px-1.5 py-0.5">/health</code> through
        the Vite proxy.
      </p>
      <p
        className={`mt-8 inline-flex w-fit rounded-full px-3 py-1 text-sm font-medium ${
          health === "ok"
            ? "bg-emerald-100 text-emerald-800"
            : health === "error"
              ? "bg-red-100 text-red-800"
              : "bg-mist-100 text-mist-700"
        }`}
      >
        {statusLabel}
      </p>
    </main>
  )
}
