import { Icon } from "../../../app/components/icons/Icon"
import { loginCopy } from "../copy"

export function LoginFooter() {
  return (
    <footer className="login-footer">
      <div className="login-footer__drop">
        <Icon name="drop" size={16} />
      </div>
      <p>{loginCopy.copyright}</p>
    </footer>
  )
}
