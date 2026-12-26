import { DewMistLogo } from "../../../app/components/brand/DewMistLogo"
import { loginCopy } from "../copy"

export function LoginHeader() {
  return (
    <header className="login-header">
      <DewMistLogo className="login-header__logo" />
      <h2 className="login-header__title">{loginCopy.welcome}</h2>
      <p className="login-header__subtitle">{loginCopy.subtitle}</p>
    </header>
  )
}
