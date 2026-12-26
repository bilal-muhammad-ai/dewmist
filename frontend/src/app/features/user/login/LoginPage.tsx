import { AuthCard } from "../../../components/layout/AuthCard"
import { AuthLayout } from "../../../components/layout/AuthLayout"
import { LoginBranding } from "./components/LoginBranding"
import { LoginFooter } from "./components/LoginFooter"
import { LoginHeader } from "./components/LoginHeader"
import { LoginForm } from "./LoginForm"
import "./login.css"

export function LoginPage() {
  return (
    <AuthLayout branding={<LoginBranding />}>
      <AuthCard>
        <LoginHeader />
        <LoginForm />
        <LoginFooter />
      </AuthCard>
    </AuthLayout>
  )
}
