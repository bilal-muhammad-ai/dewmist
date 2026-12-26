import { useState, type FormEvent } from "react"
import { Button } from "../../app/components/buttons/Button"
import { CheckboxField } from "../../app/components/fields/CheckboxField"
import { PasswordField } from "../../app/components/fields/PasswordField"
import { TextField } from "../../app/components/fields/TextField"
import { Icon } from "../../app/components/icons/Icon"
import { ApiError } from "../../app/api/client"
import { loginRequest } from "../../app/auth/authApi"
import { persistSession } from "../../app/auth/session"
import { navigate } from "../../app/navigation"
import { loginCopy } from "./copy"

type FieldErrors = {
  identifier?: string
  password?: string
}

export function LoginForm() {
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState("")
  const [helpMessage, setHelpMessage] = useState("")
  const [loading, setLoading] = useState(false)

  function validate() {
    const nextErrors: FieldErrors = {}
    if (!identifier.trim()) {
      nextErrors.identifier = loginCopy.identifierRequired
    }
    if (!password) {
      nextErrors.password = loginCopy.passwordRequired
    }
    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) {
      return
    }

    setFormError("")
    setHelpMessage("")
    if (!validate()) {
      return
    }

    setLoading(true)
    try {
      const result = await loginRequest({
        username: identifier.trim(),
        password,
        remember_me: rememberMe,
      })
      persistSession(result.access_token, result.user, rememberMe)
      navigate("/")
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setFormError(loginCopy.invalidCredentials)
      } else if (error instanceof ApiError && error.status === 0) {
        setFormError(loginCopy.networkError)
      } else {
        setFormError(loginCopy.serverError)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate dir="rtl">
      {formError ? (
        <p className="login-form__alert" role="alert">
          {formError}
        </p>
      ) : null}
      {helpMessage ? <p className="login-form__help">{helpMessage}</p> : null}
      <TextField
        label={loginCopy.identifierLabel}
        hideLabel
        name="username"
        autoComplete="username"
        placeholder={loginCopy.identifierPlaceholder}
        value={identifier}
        onChange={(event) => setIdentifier(event.target.value)}
        error={fieldErrors.identifier}
        leadingIcon={<Icon name="user" size={18} />}
        disabled={loading}
        required
      />
      <PasswordField
        label={loginCopy.passwordLabel}
        hideLabel
        name="password"
        autoComplete="current-password"
        placeholder={loginCopy.passwordPlaceholder}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password}
        disabled={loading}
        required
      />
      <div className="login-form__row">
        <CheckboxField
          label={loginCopy.rememberMe}
          checked={rememberMe}
          onChange={(event) => setRememberMe(event.target.checked)}
          disabled={loading}
        />
        <button
          type="button"
          className="login-form__link"
          onClick={() => setHelpMessage(loginCopy.forgotPasswordHelp)}
        >
          {loginCopy.forgotPassword}
        </button>
      </div>
      <Button
        type="submit"
        variant="primary"
        size="large"
        fullWidth
        loading={loading}
        icon={<Icon name="arrow" size={18} />}
        iconPosition="start"
      >
        {loading ? loginCopy.signingIn : loginCopy.signIn}
      </Button>
    </form>
  )
}
