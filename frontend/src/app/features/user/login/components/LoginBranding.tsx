import familyUrl from "../../../../../assets/images/dewmist-login-family.png"
import { loginCopy } from "../copy"

export function LoginBranding() {
  return (
    <div className="login-branding">
      <div className="login-branding__copy">
        <h1 className="login-branding__headline">
          {loginCopy.headlineLead} <span>{loginCopy.headlineAccent}</span>
        </h1>
        <p className="login-branding__description">{loginCopy.description}</p>
      </div>
      <img
        className="login-branding__family"
        src={familyUrl}
        alt={loginCopy.familyAlt}
        width={819}
        height={545}
      />
    </div>
  )
}
