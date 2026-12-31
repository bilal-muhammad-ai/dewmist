import { useEffect, useState } from "react"
import { AppPages } from "./app/AppPages"
import { meRequest } from "./app/auth/authApi"
import { clearSession, getStoredToken } from "./app/auth/session"
import { AppShell } from "./app/components/layout/AppShell"
import { currentPath, navigate } from "./app/navigation"
import { LoginPage } from "./app/features/user/login"

export function App() {
  const [path, setPath] = useState(currentPath)
  const [ready, setReady] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)

  useEffect(() => {
    const syncPath = () => setPath(currentPath())
    window.addEventListener("popstate", syncPath)
    return () => {
      window.removeEventListener("popstate", syncPath)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function restoreSession() {
      const token = getStoredToken()
      if (!token) {
        if (!cancelled) {
          setAuthenticated(false)
          setReady(true)
        }
        return
      }

      try {
        await meRequest(token)
        if (!cancelled) {
          setAuthenticated(true)
        }
      } catch {
        clearSession(false)
        if (!cancelled) {
          setAuthenticated(false)
        }
      } finally {
        if (!cancelled) {
          setReady(true)
        }
      }
    }

    void restoreSession()

    const onAuthChange = () => {
      void restoreSession()
    }
    window.addEventListener("dewmist-auth", onAuthChange)

    return () => {
      cancelled = true
      window.removeEventListener("dewmist-auth", onAuthChange)
    }
  }, [])

  useEffect(() => {
    if (!ready) {
      return
    }
    if (!authenticated && path !== "/login") {
      navigate("/login")
    }
    if (authenticated && (path === "/login" || path === "")) {
      navigate("/")
    }
  }, [authenticated, path, ready])

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center" dir="rtl">
        <p>لوڈ ہو رہا ہے…</p>
      </main>
    )
  }

  if (!authenticated) {
    return <LoginPage />
  }

  return (
    <AppShell>
      <AppPages path={path} />
    </AppShell>
  )
}
