const TOKEN_KEY = "dewmist.auth.token"
const USER_KEY = "dewmist.auth.user"

export type AuthUser = {
  id: number
  username: string
  display_name: string
}

function storageFor(remember: boolean): Storage {
  return remember ? window.localStorage : window.sessionStorage
}

export function getStoredToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY) ?? window.sessionStorage.getItem(TOKEN_KEY)
}

export function getStoredUser(): AuthUser | null {
  const raw = window.localStorage.getItem(USER_KEY) ?? window.sessionStorage.getItem(USER_KEY)
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

function notifyAuthChange() {
  window.dispatchEvent(new Event("dewmist-auth"))
}

export function persistSession(token: string, user: AuthUser, remember: boolean) {
  clearSession(false)
  const storage = storageFor(remember)
  storage.setItem(TOKEN_KEY, token)
  storage.setItem(USER_KEY, JSON.stringify(user))
  notifyAuthChange()
}

export function clearSession(notify = true) {
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
  window.sessionStorage.removeItem(TOKEN_KEY)
  window.sessionStorage.removeItem(USER_KEY)
  if (notify) {
    notifyAuthChange()
  }
}
