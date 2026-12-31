import { useId, type InputHTMLAttributes, type ReactNode } from "react"
import "./field.css"

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label?: string
  hideLabel?: boolean
  error?: string
  leadingIcon?: ReactNode
  trailing?: ReactNode
  requiredIndicator?: boolean
  fullWidth?: boolean
}

export function TextField({
  label,
  hideLabel = false,
  error,
  leadingIcon,
  trailing,
  requiredIndicator,
  fullWidth = true,
  id,
  className = "",
  disabled,
  required,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const errorId = `${fieldId}-error`

  return (
    <div className={`dm-field ${fullWidth ? "" : "dm-field--auto"} ${className}`.trim()}>
      {label ? (
        <label className={hideLabel ? "sr-only" : "dm-field__label"} htmlFor={fieldId}>
          {label}
          {required || requiredIndicator ? <span className="dm-field__required">*</span> : null}
        </label>
      ) : null}
      <div className="dm-field__control">
        {leadingIcon ? <span className="dm-field__icon">{leadingIcon}</span> : null}
        <input
          id={fieldId}
          className={[
            "dm-field__input",
            leadingIcon ? "dm-field__input--with-start" : "",
            trailing ? "dm-field__input--with-end" : "",
            error ? "dm-field__input--error" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...props}
          dir={props.dir ?? "auto"}
        />
        {trailing}
      </div>
      {error ? (
        <p className="dm-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
