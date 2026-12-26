import { apiRequest } from "../api/client"
import type { AuthUser } from "./session"

export type LoginPayload = {
  username: string
  password: string
  remember_me: boolean
}

export type LoginResult = {
  access_token: string
  token_type: string
  expires_at: string
  user: AuthUser
}

export function loginRequest(payload: LoginPayload) {
  return apiRequest<LoginResult>("/api/auth/login", {
    method: "POST",
    body: payload,
  })
}

export function meRequest(token: string) {
  return apiRequest<AuthUser>("/api/auth/me", { token })
}

export function logoutRequest(token: string) {
  return apiRequest<{ status: string }>("/api/auth/logout", {
    method: "POST",
    token,
  })
}
