import { useState } from "react"
import { Icon } from "../icons/Icon"
import { TextField, type TextFieldProps } from "./TextField"

export type PasswordFieldProps = Omit<TextFieldProps, "type" | "trailing" | "leadingIcon"> & {
  showLabel?: string
  hideLabelText?: string
}

export function PasswordField({
  showLabel = "پاس ورڈ دکھائیں",
  hideLabelText = "پاس ورڈ چھپائیں",
  disabled,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      {...props}
      disabled={disabled}
      type={visible ? "text" : "password"}
      leadingIcon={<Icon name="lock" size={18} />}
      trailing={
        <button
          type="button"
          className="dm-field__toggle"
          onClick={() => setVisible((current) => !current)}
          disabled={disabled}
          aria-label={visible ? hideLabelText : showLabel}
          aria-pressed={visible}
        >
          <Icon name={visible ? "eyeOff" : "eye"} size={18} />
        </button>
      }
    />
  )
}
